// Servidor de produção próprio (fora da Vercel): entrega o build (dist/) e a API em /api.
// Uso: npm run build && ADMIN_KEY=suasenha npm start
import http from 'node:http'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createApiHandler } from './api.js'
import { createStore } from './store.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(root, 'dist')
const port = Number(process.env.PORT) || 3000

const api = createApiHandler({
  store: createStore({ dataFile: process.env.DATA_FILE || path.join(root, 'data', 'db.json') }),
  adminKey: process.env.ADMIN_KEY,
})

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.woff2': 'font/woff2',
  '.md': 'text/markdown; charset=utf-8',
}

async function serveStatic(req, res) {
  const pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  let file = path.join(distDir, pathname)
  if (!file.startsWith(distDir)) {
    res.statusCode = 403
    return res.end()
  }
  try {
    if ((await fs.stat(file)).isDirectory()) file = path.join(file, 'index.html')
  } catch {
    file = path.join(distDir, 'index.html') // SPA fallback
  }
  try {
    const data = await fs.readFile(file)
    res.setHeader('Content-Type', MIME[path.extname(file)] || 'application/octet-stream')
    if (pathname.startsWith('/assets/')) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
    res.end(data)
  } catch {
    res.statusCode = 404
    res.end('Não encontrado')
  }
}

http
  .createServer((req, res) => {
    if (req.url === '/api' || req.url.startsWith('/api/')) {
      req.url = req.url.slice(4) || '/'
      return api(req, res)
    }
    serveStatic(req, res)
  })
  .listen(port, () => {
    console.log(`Convite de Réveillon rodando em http://localhost:${port}`)
    if (!process.env.ADMIN_KEY) console.log('Aviso: ADMIN_KEY não definida, painel /#/painel desativado.')
  })
