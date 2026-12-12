import { useCallback, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { overlays } from './Sheet'

/** Back: closes an open sheet first; a page opened from a link (no history) goes to the home page. */
export function useGoBack() {
  const navigate = useNavigate()
  return useCallback(() => {
    const top = overlays.get().at(-1)
    if (top) top()
    else if ((window.history.state?.idx ?? 0) > 0) void navigate(-1)
    else void navigate('/', { replace: true })
  }, [navigate])
}

/** A page's title, large and plain as on mcosmetic.uz; going back lives in the bottom bar (and Telegram's header). */
export default function PageHeader({ title, children }: { title?: string; children?: ReactNode }) {
  if (!title && !children) return null
  return (
    <header className="flex items-center gap-3 px-4 pt-4 pb-3">
      {title && <h1 className="min-w-0 flex-1 truncate text-[28px] leading-8 font-medium">{title}</h1>}
      {children}
    </header>
  )
}
