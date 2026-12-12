import { Eye, EyeOff, MessageSquareText, Star, Trash2 } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { api } from '@shared/api'
import { formatDate } from '@shared/format'
import { Badge, Button, Card, Empty, inputClass, Loading, PageTitle, Pagination } from '../components/ui'
import { useAction, usePage } from '../lib/client'
import type { AdminReview } from '../types'

/** Reviews appear without approval; staff hide or delete them afterwards (the product's rating is recounted). */
export default function Reviews() {
  const [params, setParams] = useSearchParams()
  const rating = params.get('rating') ?? ''
  const hidden = params.get('hidden') ?? ''
  const product = params.get('product') ?? ''
  const page = Number(params.get('page') ?? 0)
  const list = usePage<AdminReview>('reviews', '/admin/reviews', {
    rating: rating || undefined,
    is_hidden: hidden ? hidden === '1' : undefined,
    product_id: product || undefined,
  }, page)
  const act = useAction(({ id, action }: { id: number; action: 'hide' | 'unhide' | 'delete' }) =>
    action === 'delete' ? api(`/admin/reviews/${id}`, { method: 'DELETE' }) : api(`/admin/reviews/${id}/${action}`, { body: {} }), ['reviews'], 'Saqlandi')
  const set = (key: string, value: string) => setParams(prev => { const n = new URLSearchParams(prev); if (value) n.set(key, value); else n.delete(key); n.delete('page'); return n }, { replace: true })

  return (
    <>
      <PageTitle title="Sharhlar" />
      <Card>
        <div className="mb-4 grid gap-2 sm:grid-cols-3">
          <select aria-label="Baho" value={rating} onChange={e => set('rating', e.target.value)} className={inputClass}>
            <option value="">Barcha baholar</option>
            {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} yulduz</option>)}
          </select>
          <select aria-label="Holat" value={hidden} onChange={e => set('hidden', e.target.value)} className={inputClass}>
            <option value="">Hammasi</option>
            <option value="0">Koʻrinadiganlar</option>
            <option value="1">Yashirilganlar</option>
          </select>
          <input inputMode="numeric" placeholder="Mahsulot ID" value={product} onChange={e => set('product', e.target.value.replace(/\D/g, ''))} className={inputClass} />
        </div>
        {list.isPending ? <Loading /> : !list.data?.items.length ? <Empty icon={MessageSquareText} text="Sharh topilmadi" /> : (
          <ul className="divide-y divide-edge">
            {list.data.items.map(r => (
              <li key={r.id} className={`flex flex-col gap-2 py-4 sm:flex-row sm:items-start ${r.is_hidden ? 'opacity-60' : ''}`}>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold">{r.author}</span>
                    <span className="flex">{[1, 2, 3, 4, 5].map(n => <Star key={n} className={`size-3.5 ${n <= r.rating ? 'fill-brand text-brand' : 'text-line'}`} />)}</span>
                    <span className="text-xs text-muted">{formatDate(r.created_at)} · mahsulot #{r.product_id}</span>
                    {r.is_hidden && <Badge tone="bg-fill text-muted">Yashirilgan</Badge>}
                  </div>
                  {r.text && <p className="mt-1 text-sm whitespace-pre-line">{r.text}</p>}
                  {r.photos.length > 0 && <div className="mt-2 flex gap-2">{r.photos.map(src => <a key={src} href={src} target="_blank" rel="noopener noreferrer"><img src={src} alt="" className="size-16 rounded-xl object-cover" /></a>)}</div>}
                </div>
                <div className="flex gap-2">
                  <Button kind="outline" small onClick={() => act.mutate({ id: r.id, action: r.is_hidden ? 'unhide' : 'hide' })}>
                    {r.is_hidden ? <><Eye className="size-3.5" />Koʻrsatish</> : <><EyeOff className="size-3.5" />Yashirish</>}
                  </Button>
                  <Button kind="danger" small aria-label="Oʻchirish" onClick={() => window.confirm('Sharh butunlay oʻchirilsinmi?') && act.mutate({ id: r.id, action: 'delete' })}><Trash2 className="size-3.5" /></Button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <Pagination page={page} total={list.data?.total ?? 0} onPage={p => setParams(prev => { const n = new URLSearchParams(prev); if (p) n.set('page', String(p)); else n.delete('page'); return n })} />
      </Card>
    </>
  )
}
