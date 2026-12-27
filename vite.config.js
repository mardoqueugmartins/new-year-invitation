import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { createApiHandler } from './server/api.js'
import { createStore } from './server/store.js'

// Em dev, a mesma API de produção roda dentro do servidor do Vite.
const devApi = () => ({
  name: 'reveillon-dev-api',
  configureServer(server) {
    const api = createApiHandler({
      store: createStore({ dataFile: path.resolve('data/db.json') }),
      adminKey: process.env.ADMIN_KEY || 'reveillon',
    })
    server.middlewares.use('/api', api)
  },
})

export default defineConfig({
  plugins: [react(), devApi()],
  server: { host: true },
})
