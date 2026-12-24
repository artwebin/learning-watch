import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './world.css'
import App from './App.tsx'
import { startInstallSupport } from './lib/install'

startInstallSupport()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
