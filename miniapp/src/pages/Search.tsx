/* The search page's own parts (Products.tsx shows the results): the field and, before typing, the history and
   the categories — as mcosmetic.uz's search. */
import { Clock, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import type { CategoryNode } from '@shared/types'
import { useCategories } from '../api/catalog'
import { useClearSearches, useSearches } from '../api/user'
import { CategoryImage } from '../components/CatalogParts'
import { useGoBack } from '../components/PageHeader'
import { t } from '../i18n'
import { listUrl } from '../lib/params'

/** The field searches when typing stops (~0.5 s) or on Enter — not on every letter, because the backend saves
 *  first-page searches into the customer's history and the shop's statistics. */
export function SearchTop({ value, onSearch }: { value: string; onSearch: (q: string) => void }) {
  const goBack = useGoBack()
  const [text, setText] = useState(value)
  const typed = useRef(false)
  const search = useRef(onSearch)
  useEffect(() => { search.current = onSearch })
  /* a search picked from the history changes the address: show it in the field */
  useEffect(() => { if (value !== text.trim()) setText(value) }, [value])
  useEffect(() => {
    if (!typed.current) return
    const id = window.setTimeout(() => search.current(text.trim()), 500)
    return () => window.clearTimeout(id)
  }, [text])
  const type = (next: string) => {
    typed.current = true
    setText(next)
  }

  return (
    <div className="flex items-center gap-3 px-4 pt-4">
      <form onSubmit={e => { e.preventDefault(); onSearch(text.trim()) }} className="relative flex-1" role="search">
        <input
          autoFocus={!value}
          value={text}
          onChange={e => type(e.target.value)}
          type="search"
          enterKeyHint="search"
          placeholder={t('searchPlaceholder')}
          className="h-12 w-full rounded-full border-[1.5px] border-ink bg-transparent pr-11 pl-5 outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
        />
        {text && (
          <button type="button" aria-label={t('clear')} onClick={() => type('')} className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-full">
            <X className="size-5" />
          </button>
        )}
      </form>
      {!text && <button type="button" onClick={goBack} className="text-sm font-semibold">{t('cancel')}</button>}
    </div>
  )
}

const flatten = (nodes: CategoryNode[]): CategoryNode[] => nodes.flatMap(n => [n, ...flatten(n.children)])

export function SearchHistory({ onPick }: { onPick: (q: string) => void }) {
  const { data: history = [] } = useSearches(true)
  const { data: categories = [] } = useCategories()
  const clear = useClearSearches()

  return (
    <div className="flex flex-col gap-6 px-4">
      {history.length > 0 ? (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">{t('recentSearches')}</h2>
            <button type="button" onClick={() => clear.mutate()} className="text-sm text-muted">{t('clear')}</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {history.map(q => (
              <button key={q} type="button" onClick={() => onPick(q)} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-sm">
                <Clock className="size-4 text-muted" />
                {q}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <p className="text-sm text-muted">{t('searchHint')}</p>
      )}

      {categories.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">{t('categories')}</h2>
          <div className="flex flex-wrap gap-2">
            {flatten(categories).map((c, i) => (
              <Link key={c.id} to={listUrl({ category_id: c.id })} className="flex h-14 items-center gap-2.5 rounded-2xl border border-edge py-2 pr-4 pl-2 text-sm">
                <CategoryImage category={c} index={i} className="h-9 w-12 rounded-lg [&_svg]:size-5" />
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
