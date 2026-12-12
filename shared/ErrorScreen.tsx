/* What both apps show when a page breaks, instead of React Router's English developer screen. The usual cause is a
   new version being deployed while the app is open: it then asks for a file that is gone. The first such failure
   reloads the page by itself; any other error, or a second failure right after the reload, shows this screen. */
import { RefreshCw } from 'lucide-react'

const RELOADED_AT = 'kct-reloaded-at'

/** Call once at start: a lazy file (map, video player) that cannot be loaded → reload once to get the new version. */
export function reloadOnStaleFiles() {
  window.addEventListener('vite:preloadError', event => {
    if (!navigator.onLine) return /* offline: a reload would only show a blank page */
    try {
      if (Date.now() - Number(sessionStorage.getItem(RELOADED_AT) ?? 0) < 10_000) return
      sessionStorage.setItem(RELOADED_AT, String(Date.now()))
    } catch {
      return /* no storage: no way to tell a reload loop, so let the error screen show */
    }
    event.preventDefault()
    location.reload()
  })
}

/** A router's errorElement: plain words and two ways out. */
export function ErrorScreen() {
  return (
    <div className="grid min-h-dvh place-items-center px-8 text-center">
      <div className="flex w-full max-w-sm flex-col items-center gap-3">
        <span className="grid size-16 place-items-center rounded-full bg-brand-soft text-brand">
          <RefreshCw className="size-8" />
        </span>
        <h1 className="text-xl font-semibold">Nimadir xato ketdi</h1>
        <p className="text-muted">Sahifani qayta yuklang. Ilovaning yangi versiyasi chiqqan boʻlishi mumkin.</p>
        <button type="button" onClick={() => location.reload()} className="mt-2 h-14 w-full rounded-full bg-brand font-semibold text-white shadow-float active:bg-brand-strong">
          Qayta yuklash
        </button>
        <a href="/" className="py-2 text-sm font-semibold text-brand">Bosh sahifaga</a>
      </div>
    </div>
  )
}
