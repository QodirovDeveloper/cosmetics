import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { t } from '../i18n'
import { createStore } from '@shared/store'

/** Open sheets and viewers, newest last: Telegram's back button closes the top one before leaving the page. */
export const overlays = createStore<(() => void)[]>([])

/** While `open`: Escape and the back button close it, and the page under it does not scroll. */
export function useOverlay(open: boolean, onClose: () => void) {
  const latest = useRef(onClose)
  useEffect(() => { latest.current = onClose })
  useEffect(() => {
    if (!open) return
    const close = () => latest.current()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    overlays.set([...overlays.get(), close])
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      overlays.set(overlays.get().filter(fn => fn !== close))
      document.removeEventListener('keydown', onKey)
      if (!overlays.get().length) document.body.style.overflow = ''
    }
  }, [open])
}

/** A sheet from the bottom with a large title and a round close button; `full` takes the whole screen (filters,
 *  registration). `footer` stays at the bottom while the content scrolls. */
export default function Sheet({ open, onClose, title, children, footer, full = false }:
  { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; full?: boolean }) {
  useOverlay(open, onClose)
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 animate-fade bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative flex w-full max-w-xl animate-sheet flex-col rounded-t-[20px] bg-elevated ${full ? 'h-[96dvh]' : 'max-h-[92dvh]'}`}
      >
        <header className="flex items-center gap-3 px-4 pt-5 pb-3">
          <h2 className="flex-1 text-2xl font-medium">{title}</h2>
          <button type="button" aria-label={t('close')} onClick={onClose} className="grid size-10 place-items-center rounded-full border border-line">
            <X className="size-5" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 pt-1 pb-6">{children}</div>
        {footer && <div className="px-4 pt-2 pb-safe"><div className="pb-4">{footer}</div></div>}
      </div>
    </div>,
    document.body,
  )
}
