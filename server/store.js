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

// Acha a variável do Upstash mesmo com prefixo (ex.: STORAGE_KV_REST_API_URL), como a Vercel
// cria quando o banco é conectado com um "custom prefix".
function findEnv(env, names) {
  for (const n of names) if (env[n]) return env[n]
  const key = Object.keys(env).find((k) => names.some((n) => k.endsWith(`_${n}`)) && env[k])
  return key ? env[key] : undefined
}

export class ConfigError extends Error {
  name = 'ConfigError'
}

// Usa Redis quando as variáveis do Upstash existem (Vercel); senão, o arquivo local.
export async function createStore({ dataFile, env = process.env }) {
  const url = findEnv(env, ['UPSTASH_REDIS_REST_URL', 'KV_REST_API_URL'])
  const token = findEnv(env, ['UPSTASH_REDIS_REST_TOKEN', 'KV_REST_API_TOKEN'])
  if (url && token) return createRedisStore({ url, token })
  if (env.VERCEL) {
    // Na Vercel o disco é temporário: sem Redis as respostas se perderiam.
    throw new ConfigError(
      'Banco não configurado: conecte o Upstash Redis ao projeto na Vercel (Storage) e faça um Redeploy.',
    )
  }
  return createFileStore(dataFile)
}
