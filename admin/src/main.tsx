import '@fontsource-variable/montserrat'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { reloadOnStaleFiles } from '@shared/ErrorScreen'
import App from './App'

reloadOnStaleFiles()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
