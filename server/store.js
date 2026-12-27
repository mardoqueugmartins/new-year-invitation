// Onde as respostas ficam guardadas.
// - Arquivo JSON (dev local e servidor Node próprio).
// - Upstash Redis (Vercel): funções serverless não guardam arquivos entre chamadas.
// Cada store expõe read(), write(db) e lock(fn), que executa fn com exclusividade.
import { promises as fs } from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

export function createFileStore(dataFile) {
  let queue = Promise.resolve()
  return {
    async read() {
      try {
        return JSON.parse(await fs.readFile(dataFile, 'utf8'))
      } catch (err) {
        if (err.code === 'ENOENT') return null
        throw err
      }
    },
    async write(db) {
      await fs.mkdir(path.dirname(dataFile), { recursive: true })
      const tmp = `${dataFile}.${process.pid}.tmp`
      await fs.writeFile(tmp, JSON.stringify(db, null, 2))
      await fs.rename(tmp, dataFile)
    },
    lock(fn) {
      const run = queue.then(fn)
      queue = run.catch(() => {})
      return run
    },
  }
}

const RELEASE = `if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end`

// client: opcional, para testes (objeto com get, set e eval como o do @upstash/redis).
export async function createRedisStore({ url, token, key = 'convite-reveillon:db', client }) {
  const redis = client ?? new (await import('@upstash/redis')).Redis({ url, token })
  const lockKey = `${key}:lock`
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  return {
    async read() {
      return (await redis.get(key)) ?? null
    },
    async write(db) {
      await redis.set(key, db)
    },
    // Trava distribuída curta: impede que duas funções gravem ao mesmo tempo (ex.: o mesmo prato).
    async lock(fn) {
      const id = crypto.randomUUID()
      for (let i = 0; ; i++) {
        if (await redis.set(lockKey, id, { nx: true, px: 8000 })) break
        if (i >= 40) throw new Error('Banco ocupado, tente de novo.')
        await sleep(100 + Math.random() * 100)
      }
      try {
        return await fn()
      } finally {
        await redis.eval(RELEASE, [lockKey], [id]).catch(() => {})
      }
    },
  }
}

// Usa Redis quando as variáveis do Upstash existem (Vercel); senão, o arquivo local.
export async function createStore({ dataFile }) {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN
  if (url && token) return createRedisStore({ url, token })
  if (process.env.VERCEL) {
    // Na Vercel o disco é temporário: sem Redis as respostas se perderiam.
    throw new Error('Banco não configurado: conecte o Upstash Redis ao projeto na Vercel.')
  }
  return createFileStore(dataFile)
}
