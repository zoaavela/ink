import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@/styles/tokens.css'
import '@/styles/base.css'
import App from '@/App'
import { PreviewsContext, readPreviews } from '@/lib/previews'

if (import.meta.env.PROD) console.log('psst. tape play.')

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <PreviewsContext.Provider value={readPreviews()}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </PreviewsContext.Provider>
  </StrictMode>
)

if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
