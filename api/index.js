// Função serverless da Vercel: recebe todas as rotas /api/* (ver vercel.json) e repassa para a mesma API do servidor.
import { createApiHandler } from '../server/api.js'
import { createStore } from '../server/store.js'

const handler = createApiHandler({
  store: createStore({ dataFile: '/tmp/convite-db.json' }), // na Vercel exige Upstash Redis
  adminKey: process.env.ADMIN_KEY,
})

export default function vercelHandler(req, res) {
  const url = new URL(req.url, 'http://x')
  const route = url.searchParams.get('path') ?? url.pathname.replace(/^\/api/, '')
  req.url = `/${route.replace(/^\/+/, '')}`
  return handler(req, res)
}
