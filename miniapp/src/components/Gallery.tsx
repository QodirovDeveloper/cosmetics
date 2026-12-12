import { Play, X } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Media } from '@shared/types'
import { t } from '../i18n'
import { useOverlay } from './Sheet'
import { Img, Spinner } from './ui'

const VideoPlayer = lazy(() => import('./VideoPlayer'))
const slideIndex = (el: HTMLElement) => Math.round(el.scrollLeft / el.clientWidth)

/** The product's pictures and videos, swiped sideways; a picture opens full screen at 1600 px. */
export default function Gallery({ media, alt, children }: { media: Media[]; alt: string; children?: ReactNode }) {
  const [index, setIndex] = useState(0)
  const [viewer, setViewer] = useState<number | null>(null)
  const photos = media.filter(m => m.urls)

  return (
    <div className="relative bg-elevated">
      <div onScroll={e => setIndex(slideIndex(e.currentTarget))} className="no-scrollbar flex aspect-[3/4] snap-x snap-mandatory overflow-x-auto">
        {media.length === 0 && <Img src={null} alt={alt} className="size-full shrink-0" />}
        {media.map((m, i) => (
          <div key={m.id} className="relative size-full shrink-0 snap-center">
            {m.type === 'video' ? (
              <VideoSlide media={m} active={i === index} />
            ) : (
              <button type="button" className="size-full" onClick={() => setViewer(photos.indexOf(m))}>
                <Img src={m.urls?.m} alt={alt} className="size-full object-contain" />
              </button>
            )}
          </div>
        ))}
      </div>
      {media.length > 1 && (
        /* white dots on a dark pill: visible over light pictures and over a black video alike */
        <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/30 px-2 py-1.5 backdrop-blur-sm">
          {media.map((m, i) => (
            <span key={m.id} className={`h-1.5 rounded-full transition-all ${i === index ? 'w-4 bg-white' : 'w-1.5 bg-white/50'}`} />
          ))}
        </div>
      )}
      {children}
      {viewer !== null && <Viewer images={photos.map(p => p.urls!.l)} start={viewer} onClose={() => setViewer(null)} />}
    </div>
  )
}

/** The poster with a play button; the HLS player (and hls.js) loads only after a tap, and stops when swiped away. */
function VideoSlide({ media, active }: { media: Media; active: boolean }) {
  const [playing, setPlaying] = useState(false)
  useEffect(() => { if (!active) setPlaying(false) }, [active])
  if (playing && media.hls_url) {
    return (
      <Suspense fallback={<div className="grid size-full place-items-center bg-black"><Spinner /></div>}>
        <VideoPlayer src={media.hls_url} poster={media.poster_url ?? undefined} />
      </Suspense>
    )
  }
  return (
    <button type="button" aria-label="Video" onClick={() => setPlaying(true)} className="relative size-full">
      <Img src={media.poster_url} alt="" className="size-full object-cover" />
      <span className="absolute inset-0 grid place-items-center">
        <span className="grid size-16 place-items-center rounded-full bg-black/50 text-white backdrop-blur-sm">
          <Play className="ml-1 size-7 fill-white" />
        </span>
      </span>
    </button>
  )
}

/** Full-screen pictures (product photos, review photos). */
export function Viewer({ images, start, onClose }: { images: string[]; start: number; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(start)
  useOverlay(true, onClose)
  useEffect(() => {
    if (ref.current) ref.current.scrollLeft = start * ref.current.clientWidth
  }, [start])

  return createPortal(
    <div className="fixed inset-0 z-[70] flex animate-fade flex-col bg-black text-white">
      <div className="flex items-center justify-between p-3">
        <span className="px-2 text-sm tabular-nums">{index + 1} / {images.length}</span>
        <button type="button" aria-label={t('close')} onClick={onClose} className="grid size-10 place-items-center rounded-full bg-white/15">
          <X className="size-5" />
        </button>
      </div>
      <div ref={ref} onScroll={e => setIndex(slideIndex(e.currentTarget))} className="no-scrollbar flex flex-1 snap-x snap-mandatory overflow-x-auto">
        {images.map((src, i) => (
          <img key={i} src={src} alt="" className="h-full w-full shrink-0 snap-center object-contain" />
        ))}
      </div>
    </div>,
    document.body,
  )
}
