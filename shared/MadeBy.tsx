const SITE = 'https://memortech.uz'

/** The developer's credit in both apps. `open` is how the Mini App opens a link from inside Telegram. */
export function MadeBy({ open, className = '' }: { open?: (url: string) => void; className?: string }) {
  return (
    <footer lang="en" className={`text-center text-xs text-muted ${className}`}>
      Designed &amp; Developed by{' '}
      <a href={SITE} target="_blank" rel="noopener" onClick={open && (e => { e.preventDefault(); open(SITE) })} className="inline-block py-2 font-semibold text-brand">Memor Tech</a>
    </footer>
  )
}
