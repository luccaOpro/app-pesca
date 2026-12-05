import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Las versiones anteriores guardaban zonas de mapa descargadas de
// OpenStreetMap (ya no se permite): se borran una vez para liberar espacio.
try {
  if (localStorage.getItem('pesca:zonas-offline') !== null) {
    indexedDB.deleteDatabase('leaflet.offline')
    localStorage.removeItem('pesca:zonas-offline')
  }
} catch { /* sin almacenamiento */ }

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
