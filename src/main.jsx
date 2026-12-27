import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'
import { preventOrphans } from './lib/noOrphans.js'

const root = document.getElementById('root')
preventOrphans(root)

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
