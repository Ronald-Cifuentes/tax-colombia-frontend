import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App, registerUnhandledRejectionHandler } from './app'
import './main.scss'

registerUnhandledRejectionHandler()

const container = document.getElementById('root')

if (!container) throw new Error('Missing #root element')

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
)
