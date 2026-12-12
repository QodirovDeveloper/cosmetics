import { Search, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import type { CategoryNode } from '@shared/types'
import { t } from '../i18n'

/** The grey search pill (catalog and lists): a link to the search page. */
export function SearchLink({ className = '' }: { className?: string }) {
  return (
    <Link to="/search" className={`flex h-12 items-center gap-2.5 rounded-full bg-fill px-4 text-muted ${className}`}>
      <Search className="size-5 text-ink" />
      <span className="truncate">{t('searchPlaceholder')}</span>
    </Link>
  )
}

/* Soft backgrounds for category pictures, as mcosmetic's tiles: rose, grey, and now and then blue. */
const TINTS = ['bg-brand-soft', 'bg-fill', 'bg-brand-soft', 'bg-[rgb(29_106_199/0.12)]']
export const tint = (i: number) => TINTS[i % TINTS.length]

export function CategoryImage({ category, index, className = '' }: { category: CategoryNode; index: number; className?: string }) {
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden ${tint(index)} ${className}`}>
      {category.image ? (
        <img src={category.image} alt="" loading="lazy" className="size-full object-cover" />
      ) : (
        <Sparkles className="size-8 text-brand-accent" strokeWidth={1.4} />
      )}
    </span>
  )
}
