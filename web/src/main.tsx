import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { Provedor } from './estado'
import './estilo.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provedor>
      <App />
    </Provedor>
  </StrictMode>,
)
