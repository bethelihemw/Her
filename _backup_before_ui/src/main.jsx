import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { LanguageProvider } from './LanguageContext'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>
)
// Offline support: only in the built app, not in development
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', async () => {
    await navigator.serviceWorker.register('/sw.js')
    const reg = await navigator.serviceWorker.ready
    const urls = performance
      .getEntriesByType('resource')
      .map((e) => e.name)
      .filter((u) => !u.includes('/api/'))
    reg.active?.postMessage({ type: 'CACHE_URLS', urls: [location.origin + '/', ...urls] })
  })
}
