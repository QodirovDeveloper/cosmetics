import { MessageSquareText, PenLine, Star } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'
import { formatDate } from '@shared/format'
import type { Review } from '@shared/types'
import { useProduct, useReviews } from '../api/catalog'
import { Viewer } from '../components/Gallery'
import PageHeader from '../components/PageHeader'
import ReviewSheet from '../components/ReviewSheet'
import { Button, Empty, ErrorBlock, LoadMore, Skeleton } from '../components/ui'
import { t } from '../i18n'
import { withAccount } from '../lib/session'
import { showError } from '../lib/toast'

/** Five small stars in the brand colour, filled up to the rating. */
const StarRow = ({ value, size = 'size-3.5' }: { value: number; size?: string }) => (
  <span className="flex gap-0.5" aria-label={`${value.toFixed(1)} / 5`}>
    {[1, 2, 3, 4, 5].map(n => <Star key={n} className={`${size} ${n <= Math.round(value) ? 'fill-brand text-brand' : 'text-line'}`} />)}
  </span>
)

/** All reviews of a product, and the customer's own one to write or change (one review per product). */
export default function Reviews() {
  const id = Number(useParams().id)
  const { data: product } = useProduct(id)
  const list = useReviews(id)
  const [open, setOpen] = useState(false)
  const mine = list.items.find(r => r.is_mine) ?? null
  const write = () => withAccount(async () => setOpen(true)).catch(showError)

  return (
    <div>
      <PageHeader title={t('reviews')} />
      <div className="flex flex-col gap-3 px-4">
        {product && (
          <div className="flex items-center gap-4 rounded-3xl bg-fill p-4">
            <span className="text-4xl font-semibold">{product.rating_avg.toFixed(1)}</span>
            <div className="flex flex-col gap-1">
              <StarRow value={product.rating_avg} size="size-5" />
              <span className="text-sm text-muted">{t('reviewsCount', { n: list.total })}</span>
            </div>
          </div>
        )}
        <Button kind="outline" onClick={write}>
          <PenLine className="size-5" />
          {mine ? t('myReview') : t('writeReview')}
        </Button>

        {list.isPending && Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-28" />)}
        {list.isError && <ErrorBlock onRetry={list.refetch} />}
        {!list.isPending && !list.isError && !list.items.length && <Empty icon={MessageSquareText} title={t('noReviews')} />}
        {list.items.map(r => <ReviewItem key={r.id} review={r} onEdit={r.is_mine ? write : undefined} />)}
        <LoadMore list={list} />
      </div>
      <ReviewSheet open={open} productId={id} mine={mine} onClose={() => setOpen(false)} />
    </div>
  )
}

export function ReviewItem({ review, onEdit }: { review: Review; onEdit?: () => void }) {
  const [viewer, setViewer] = useState<number | null>(null)
  return (
    <article className="rounded-3xl border border-edge p-4">
      <div className="flex items-center gap-2">
        <span className="truncate text-sm font-semibold">{review.author}</span>
        {review.is_mine && <span className="shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-medium text-brand">{t('myReview')}</span>}
        <span className="ml-auto shrink-0 text-xs text-muted">{formatDate(review.created_at, false)}</span>
      </div>
      <div className="mt-1.5"><StarRow value={review.rating} /></div>
      {review.text && <p className="mt-2 text-sm whitespace-pre-line">{review.text}</p>}
      {review.photos.length > 0 && (
        <div className="mt-3 flex gap-2">
          {review.photos.map((src, i) => (
            <button key={src} type="button" onClick={() => setViewer(i)}>
              <img src={src} alt="" loading="lazy" className="size-20 rounded-2xl object-cover" />
            </button>
          ))}
        </div>
      )}
      {onEdit && <button type="button" onClick={onEdit} className="mt-3 text-sm font-semibold text-brand">{t('edit')}</button>}
      {viewer !== null && <Viewer images={review.photos} start={viewer} onClose={() => setViewer(null)} />}
    </article>
  )
}
