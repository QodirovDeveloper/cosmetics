import { ImagePlus, X } from 'lucide-react'
import { useState } from 'react'
import { uploadMedia } from '../lib/files'
import { showError } from '../lib/toast'
import { Spinner } from './ui'

/** One picture (category, brand logo, collection, banner, announcement): uploaded at once through POST
 *  /admin/media, then its id goes into the form. `onChange(null)` removes it. */
export default function ImageInput({ url, onChange, wide = false }:
  { url: string | null; onChange: (media: { id: number; url: string } | null) => void; wide?: boolean }) {
  const [busy, setBusy] = useState(false)
  const pick = async (file?: File) => {
    if (!file) return
    setBusy(true)
    try {
      const media = await uploadMedia(file)
      onChange({ id: media.id, url: media.urls?.m ?? media.urls?.s ?? '' })
    } catch (e) {
      showError(e)
    } finally {
      setBusy(false)
    }
  }
  const box = `relative grid shrink-0 place-items-center overflow-hidden rounded-2xl border border-dashed border-line bg-fill ${wide ? 'aspect-[4/5] w-40' : 'size-28'}`

  return (
    <div className="flex items-end gap-3">
      <label className={`${box} cursor-pointer`}>
        {url ? <img src={url} alt="" className="size-full object-cover" /> : busy ? <Spinner /> : <ImagePlus className="size-7 text-muted" />}
        {busy && url && <span className="absolute inset-0 grid place-items-center bg-white/60"><Spinner /></span>}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={busy} onChange={e => { void pick(e.target.files?.[0]); e.target.value = '' }} />
      </label>
      {url && (
        <button type="button" onClick={() => onChange(null)} className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-danger">
          <X className="size-3.5" />
          Olib tashlash
        </button>
      )}
    </div>
  )
}
