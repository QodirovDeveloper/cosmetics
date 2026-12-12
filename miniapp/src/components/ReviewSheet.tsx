import { ImagePlus, X } from 'lucide-react'
import { useState, type ChangeEvent } from 'react'
import type { Review } from '@shared/types'
import { uploadImage, useDeleteReview, useSaveReview } from '../api/catalog'
import { t } from '../i18n'
import { confirmDialog } from '../lib/telegram'
import { showError, toast } from '../lib/toast'
import Sheet from './Sheet'
import { areaClass, Button, Spinner, StarPicker } from './ui'

/** Writing or changing the customer's one review of a product: 1–5 stars, text, up to 3 photos. */
export default function ReviewSheet({ open, productId, mine, onClose }:
  { open: boolean; productId: number; mine: Review | null; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title={mine ? t('myReview') : t('writeReview')}>
      {open && <ReviewForm productId={productId} mine={mine} onClose={onClose} />}
    </Sheet>
  )
}

/* A saved review gives photo URLs only; their ids (needed to keep them) are in the URL: /media/images/{id}/… */
const photoId = (url: string) => Number(url.match(/\/images\/(\d+)\//)?.[1]) || 0

function ReviewForm({ productId, mine, onClose }: { productId: number; mine: Review | null; onClose: () => void }) {
  const [rating, setRating] = useState(mine?.rating ?? 0)
  const [text, setText] = useState(mine?.text ?? '')
  const [photos, setPhotos] = useState(() => (mine?.photos ?? []).map(url => ({ id: photoId(url), url })).filter(p => p.id))
  const [uploading, setUploading] = useState(false)
  const save = useSaveReview(productId)
  const remove = useDeleteReview(productId)

  const addPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      const media = await uploadImage(file)
      setPhotos(list => [...list, { id: media.id, url: media.urls?.s ?? '' }])
    } catch (err) {
      showError(err)
    } finally {
      setUploading(false)
    }
  }
  const submit = () =>
    save.mutate(
      { rating, text: text.trim() || null, photo_ids: photos.map(p => p.id) },
      { onSuccess: () => { toast(t('reviewSaved')); onClose() } },
    )
  const del = async () => {
    if (await confirmDialog(t('confirmDeleteReview'))) remove.mutate(undefined, { onSuccess: onClose })
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col items-center gap-1">
        <span className="text-sm text-muted">{t('yourRating')}</span>
        <StarPicker value={rating} onChange={setRating} />
      </div>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        rows={4}
        maxLength={2000}
        placeholder={t('reviewText')}
        className={areaClass}
      />
      <div className="flex gap-3">
        {photos.map(p => (
          <div key={p.id} className="relative size-20">
            <img src={p.url} alt="" className="size-full rounded-2xl object-cover" />
            <button
              type="button"
              aria-label={t('clear')}
              onClick={() => setPhotos(list => list.filter(x => x.id !== p.id))}
              className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-ink text-bg"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ))}
        {photos.length < 3 && (
          <label className="grid size-20 cursor-pointer place-items-center rounded-2xl border border-dashed border-line text-muted">
            {uploading ? (
              <Spinner className="size-6" />
            ) : (
              <span className="flex flex-col items-center gap-1 text-xs">
                <ImagePlus className="size-6" />
                {t('addPhoto')}
              </span>
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={uploading} onChange={addPhoto} />
          </label>
        )}
      </div>
      <Button size="lg" disabled={!rating || uploading} loading={save.isPending} onClick={submit}>{t('send')}</Button>
      {mine && <Button kind="danger" loading={remove.isPending} onClick={del}>{t('deleteReview')}</Button>}
    </div>
  )
}
