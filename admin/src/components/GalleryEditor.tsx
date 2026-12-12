/* A product's pictures and videos (≤ 20, at least one; ≤ 3 videos). Files go up through POST /admin/media with a
   progress bar; a picture is ready at once, a video waits for the worker (pending → processing → ready/failed),
   and the editor page asks the product again every 5 s meanwhile. A file can belong to one colour or to all. */
import { ArrowLeft, ArrowRight, Film, Trash2, Upload } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { api } from '@shared/api'
import type { Media } from '@shared/types'
import { queryClient } from '../lib/client'
import { uploadMedia } from '../lib/files'
import { showError } from '../lib/toast'
import type { AdminProduct } from '../types'
import { Badge, Button, inputClass } from './ui'

type Item = { media_id: number; variant_id: number | null }
const STATE: Record<string, { label: string; tone: string }> = {
  pending: { label: 'Navbatda', tone: 'bg-gold-soft text-[#7a5410]' },
  processing: { label: 'Ishlanmoqda', tone: 'bg-brand-soft text-brand' },
  failed: { label: 'Xato', tone: 'bg-danger-soft text-danger' },
}

/** Picks files and uploads them one after another, reporting each uploaded media. */
function Uploader({ onUploaded }: { onUploaded: (media: Media) => Promise<unknown> | void }) {
  const [progress, setProgress] = useState<number | null>(null)
  const pick = async (files: FileList | null) => {
    for (const file of Array.from(files ?? [])) {
      try {
        setProgress(0)
        await onUploaded(await uploadMedia(file, setProgress))
      } catch (e) {
        showError(e)
      }
    }
    setProgress(null)
  }
  return (
    <label className="relative grid aspect-square cursor-pointer place-items-center overflow-hidden rounded-2xl border border-dashed border-line bg-fill text-center text-xs text-muted">
      {progress === null ? <span className="flex flex-col items-center gap-1 px-2"><Upload className="size-6" />Rasm yoki video</span> : <span className="font-semibold text-brand">{progress}%</span>}
      {progress !== null && <span className="absolute inset-x-0 bottom-0 h-1 bg-brand" style={{ width: `${progress}%` }} />}
      <input type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm" className="hidden" disabled={progress !== null} onChange={e => { void pick(e.target.files); e.target.value = '' }} />
    </label>
  )
}

function Thumb({ media }: { media: Pick<Media, 'type' | 'status' | 'urls' | 'poster_url'> }) {
  const src = media.type === 'video' ? media.poster_url : media.urls?.s
  return (
    <div className="relative aspect-square overflow-hidden rounded-2xl bg-fill">
      {src ? <img src={src} alt="" className="size-full object-cover" /> : <span className="grid size-full place-items-center text-muted"><Film className="size-7" /></span>}
      {media.type === 'video' && <span className="absolute top-1.5 left-1.5 rounded-full bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white">Video</span>}
      {STATE[media.status] && <span className="absolute right-1.5 bottom-1.5"><Badge tone={STATE[media.status].tone}>{STATE[media.status].label}</Badge></span>}
    </div>
  )
}

/** A new product's files (sent as media_ids; they belong to all colours until the product exists). */
export function DraftMedia({ value, onChange }: { value: Media[]; onChange: (value: Media[]) => void }) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
      {value.map(m => (
        <div key={m.id} className="flex flex-col gap-1.5">
          <Thumb media={m} />
          <Button kind="ghost" small onClick={() => onChange(value.filter(x => x.id !== m.id))}><Trash2 className="size-3.5" />Olib tashlash</Button>
        </div>
      ))}
      <Uploader onUploaded={m => onChange([...value, m])} />
    </div>
  )
}

/** An existing product's gallery: every change (order, colour, removal, a new file) is saved at once with
 *  PUT /admin/products/{id}/media; files left out of the list are removed from the product. */
export function GalleryEditor({ product }: { product: AdminProduct }) {
  /* the answer is the whole product: it replaces the cached one, so the next change starts from it */
  const put = useMutation({
    mutationFn: (items: Item[]) => api<AdminProduct>(`/admin/products/${product.id}/media`, { method: 'PUT', body: { items } }),
    onSuccess: saved => queryClient.setQueryData(['product', product.id], saved),
    onError: showError,
  })
  const current = (): Item[] =>
    (queryClient.getQueryData<AdminProduct>(['product', product.id]) ?? product).media.map(m => ({ media_id: m.id, variant_id: m.variant_id }))
  const items = current()
  const colours = product.variants.filter(v => v.color)
  const move = (i: number, by: number) => {
    const next = [...items]
    ;[next[i], next[i + by]] = [next[i + by], next[i]]
    put.mutate(next)
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {product.media.map((m, i) => (
        <div key={m.id} className="flex flex-col gap-1.5">
          <Thumb media={m} />
          {colours.length > 0 && (
            <select aria-label="Qaysi rangniki" value={m.variant_id ?? ''} disabled={put.isPending}
              onChange={e => put.mutate(items.map((it, j) => (j === i ? { ...it, variant_id: e.target.value ? Number(e.target.value) : null } : it)))}
              className={`${inputClass} h-8 text-xs`}>
              <option value="">Barcha ranglar</option>
              {colours.map(v => <option key={v.id} value={v.id}>{v.color}</option>)}
            </select>
          )}
          <div className="flex justify-between">
            <Button kind="ghost" small aria-label="Chapga" disabled={i === 0 || put.isPending} onClick={() => move(i, -1)}><ArrowLeft className="size-3.5" /></Button>
            <Button kind="ghost" small aria-label="Oʻchirish" disabled={product.media.length === 1 || put.isPending}
              onClick={() => window.confirm('Fayl mahsulotdan olib tashlansinmi?') && put.mutate(items.filter((_, j) => j !== i))}><Trash2 className="size-3.5" /></Button>
            <Button kind="ghost" small aria-label="Oʻngga" disabled={i === items.length - 1 || put.isPending} onClick={() => move(i, 1)}><ArrowRight className="size-3.5" /></Button>
          </div>
        </div>
      ))}
      {product.media.length < 20 && <Uploader onUploaded={m => put.mutateAsync([...current(), { media_id: m.id, variant_id: null }])} />}
    </div>
  )
}
