import '@fontsource-variable/montserrat'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { reloadOnStaleFiles } from '@shared/ErrorScreen'
import App from './App'
import { deepLink } from './lib/params'
import { paintTelegram, setupTelegram, startParam } from './lib/telegram'

reloadOnStaleFiles()
setupTelegram(dark => {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  paintTelegram(dark ? '#121012' : '#ffffff')
})

/* A shared product link (startapp=p_12) or the bot's button (?start=checkout) opens its page instead of the home
   page; this happens before the router reads the address. */
const target = location.pathname === '/' ? deepLink(startParam) : null
if (target) history.replaceState(null, '', target)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
