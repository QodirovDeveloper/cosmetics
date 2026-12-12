import { CircleAlert, CircleCheck } from 'lucide-react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { registration } from '../lib/session'
import { useBackButton } from '../lib/telegram'
import { toasts } from '../lib/toast'
import AccountSheet from './AccountSheet'
import { useGoBack } from './PageHeader'
import { overlays } from './Sheet'
import TabBar from './TabBar'

const MAIN_PAGES = ['/', '/catalog', '/favorites', '/profile']
/* these pages draw their own bottom bar (back + the main action) instead of the tab bar */
const OWN_BAR = /^\/(product\/\d+$|cart$|checkout$)/

/** Every page: the floating tab bar (with a back button below the main pages), Telegram's back button, messages,
 *  and the registration sheet that any action can open. */
export default function Layout() {
  const { pathname } = useLocation()
  const sheetsOpen = overlays.use().length > 0
  const goBack = useGoBack()
  const main = MAIN_PAGES.includes(pathname)
  useBackButton(main && !sheetsOpen ? null : goBack)

  return (
    <div className="mx-auto min-h-dvh max-w-xl">
      <main className="pb-tabs">
        <Outlet />
      </main>
      {!OWN_BAR.test(pathname) && <TabBar back={!main} />}
      <Toaster />
      <RegistrationSheet />
      <ScrollRestoration />
    </div>
  )
}

function Toaster() {
  const toast = toasts.use()
  if (!toast) return null
  const Icon = toast.kind === 'ok' ? CircleCheck : CircleAlert
  return (
    <div
      key={toast.id}
      role="status"
      className="fixed inset-x-4 top-3 z-[80] mx-auto flex max-w-md animate-fade items-start gap-2.5 rounded-3xl bg-ink px-4 py-3 text-sm font-medium text-bg shadow-float"
    >
      <Icon className={`size-5 shrink-0 ${toast.kind === 'ok' ? 'text-ok' : 'text-danger'}`} />
      {toast.text}
    </div>
  )
}

/** Opened by withAccount() when an action needs a registered customer. */
function RegistrationSheet() {
  const answer = registration.use()
  return <AccountSheet open={!!answer} mode="register" onDone={() => answer?.(true)} onClose={() => answer?.(false)} />
}
