// API do convite: handler Node puro (req, res), usado pelo Vite em dev, pelo server/index.js e pela função da Vercel.
// O armazenamento vem de server/store.js (arquivo JSON ou Redis); toda escrita roda sob store.lock.
import crypto from 'node:crypto'
import { COUPLES, MAIN_DISHES, SIDES, DESSERTS, JUICES, SODAS } from '../src/data/options.js'

const MAX_BODY = 16 * 1024
const MAX_TEXT = 500

const emptyCouple = () => ({
  status: 'pending',
  token: null,
  completed: false,
  mainDish: null,
  side: null,
  drink: null,
  dessert: null,
  palette: '',
  updatedAt: null,
})

class HttpError extends Error {
  constructor(status, message, extra = {}) {
    super(message)
    this.status = status
    this.extra = extra
  }
}

// store: objeto (ou Promise de objeto) com read(), write(db) e lock(fn).
export function createApiHandler({ store, adminKey }) {
  const ready = Promise.resolve(store)
  ready.catch(() => {}) // o erro reaparece em cada requisição, sem derrubar o processo

  async function load() {
    const db = (await (await ready).read()) || { couples: {} }
    db.couples ||= {}
    for (const c of COUPLES) db.couples[c.id] = { ...emptyCouple(), ...db.couples[c.id] }
    return db
  }

  // Executa fn com exclusividade sobre o banco; só grava se fn terminar sem erro.
  async function mutate(fn) {
    const s = await ready
    return s.lock(async () => {
      const db = await load()
      const result = await fn(db)
      await s.write(db)
      return result
    })
  }

  const publicCouple = (id, c) => ({
    id,
    status: c.status,
    completed: c.completed,
    mainDish: c.mainDish,
    side: c.side,
    drink: c.drink,
    dessert: c.dessert,
    palette: c.palette,
    updatedAt: c.updatedAt,
  })

  const publicState = (db) => ({
    couples: COUPLES.map((c) => publicCouple(c.id, db.couples[c.id])),
  })

  function getCouple(db, coupleId) {
    const c = db.couples[coupleId]
    if (!c) throw new HttpError(400, 'Dupla inválida.')
    return c
  }

  function requireOwner(c, token) {
    if (c.status !== 'confirmed' || !c.token || c.token !== token) {
      throw new HttpError(403, 'Sessão expirada. Volte ao início e identifique sua dupla novamente.')
    }
  }

  function validateChoice(db, coupleId, field, value) {
    const inList = (list, v) => typeof v === 'string' && list.some((o) => o.id === v)
    switch (field) {
      case 'drink': {
        // Suco ou refrigerante de 2 litros; bebida pode repetir entre as duplas.
        const list = value?.type === 'suco' ? JUICES : value?.type === 'refrigerante' ? SODAS : null
        if (!list || !inList(list, value.flavor)) throw new HttpError(400, 'Bebida inválida.')
        return { type: value.type, flavor: value.flavor }
      }
      case 'mainDish':
      case 'side':
      case 'dessert': {
        const list = { mainDish: MAIN_DISHES, side: SIDES, dessert: DESSERTS }[field]
        if (!inList(list, value)) throw new HttpError(400, 'Opção inválida.')
        const takenBy = Object.entries(db.couples).find(
          ([id, c]) => id !== coupleId && c.status === 'confirmed' && c[field] === value,
        )
        if (takenBy) {
          throw new HttpError(409, 'Ops! Outra dupla acabou de escolher essa opção.', { takenBy: takenBy[0] })
        }
        return value
      }
      case 'palette':
        return String(value ?? '').trim().slice(0, MAX_TEXT)
      case 'completed':
        return true
      default:
        throw new HttpError(400, 'Campo inválido.')
    }
  }

  const routes = {
    'GET /state': async () => publicState(await load()),

    'POST /rsvp': ({ body }) =>
      mutate((db) => {
        const c = getCouple(db, body.coupleId)
        const isOwner = c.token && c.token === body.token
        if (c.status === 'confirmed' && !isOwner) {
          throw new HttpError(409, 'Esta dupla já confirmou presença.')
        }
        if (body.answer === 'accept') {
          c.status = 'confirmed'
          c.token = isOwner ? c.token : crypto.randomBytes(16).toString('hex')
        } else if (body.answer === 'decline') {
          Object.assign(c, emptyCouple(), { status: 'declined' })
        } else {
          throw new HttpError(400, 'Resposta inválida.')
        }
        c.updatedAt = new Date().toISOString()
        return { token: c.token, state: publicState(db) }
      }),

    'POST /choice': ({ body }) =>
      mutate((db) => {
        const c = getCouple(db, body.coupleId)
        requireOwner(c, body.token)
        c[body.field] = validateChoice(db, body.coupleId, body.field, body.value)
        c.updatedAt = new Date().toISOString()
        return { state: publicState(db) }
      }),

    'GET /admin': async ({ req }) => {
      checkAdmin(req)
      const db = await load()
      return {
        couples: COUPLES.map((c) => {
          const { token, ...rest } = db.couples[c.id]
          return { id: c.id, ...rest }
        }),
      }
    },

    'POST /admin/reset': ({ req, body }) => {
      checkAdmin(req)
      return mutate((db) => {
        getCouple(db, body.coupleId)
        db.couples[body.coupleId] = emptyCouple()
        return { ok: true }
      })
    },
  }

  function checkAdmin(req) {
    if (!adminKey) throw new HttpError(503, 'Painel desativado: defina a variável ADMIN_KEY no servidor.')
    const given = String(req.headers['x-admin-key'] || '')
    const a = Buffer.from(given)
    const b = Buffer.from(adminKey)
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) throw new HttpError(401, 'Senha incorreta.')
  }

  function readBody(req) {
    // A Vercel já entrega o corpo lido em req.body.
    if (req.body !== undefined) {
      if (typeof req.body !== 'string') return Promise.resolve(req.body || {})
      try {
        return Promise.resolve(req.body ? JSON.parse(req.body) : {})
      } catch {
        return Promise.reject(new HttpError(400, 'JSON inválido.'))
      }
    }
    return new Promise((resolve, reject) => {
      let size = 0
      const chunks = []
      req.on('data', (chunk) => {
        size += chunk.length
        if (size > MAX_BODY) {
          reject(new HttpError(413, 'Requisição muito grande.'))
          req.destroy()
          return
        }
        chunks.push(chunk)
      })
      req.on('end', () => {
        if (!chunks.length) return resolve({})
        try {
          resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
        } catch {
          reject(new HttpError(400, 'JSON inválido.'))
        }
      })
      req.on('error', reject)
    })
  }

  // Espera req.url já sem o prefixo /api (ex.: "/state").
  return async function handler(req, res) {
    const send = (status, payload) => {
      res.statusCode = status
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.setHeader('Cache-Control', 'no-store')
      res.end(JSON.stringify(payload))
    }
    const pathname = new URL(req.url, 'http://x').pathname.replace(/\/+$/, '') || '/'
    const route = routes[`${req.method} ${pathname}`]
    if (!route) return send(404, { error: 'Não encontrado.' })
    try {
      const body = req.method === 'POST' ? await readBody(req) : {}
      send(200, await route({ req, body }))
    } catch (err) {
      if (err instanceof HttpError) return send(err.status, { error: err.message, ...err.extra })
      console.error(err)
      // Erro de configuração (ex.: banco não conectado): mostra o motivo para quem está publicando.
      if (err?.name === 'ConfigError' || err?.constructor?.name === 'ConfigError') {
        return send(503, { error: err.message })
      }
      send(500, { error: 'Erro no servidor. Tente novamente.' })
    }
  }
}
