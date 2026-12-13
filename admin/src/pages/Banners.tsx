import { useQuery } from '@tanstack/react-query'
import { Image, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { api } from '@shared/api'
import { formatDate, fromLocalInput, toLocalInput } from '@shared/format'
import type { LinkType } from '@shared/types'
import ImageInput from '../components/ImageInput'
import ProductPicker, { useProductNames } from '../components/ProductPicker'
import { Badge, Button, Card, Empty, Field, inputClass, Loading, Modal, PageTitle, Toggle } from '../components/ui'
import { categoryTree, useAction, useBrands, useCategories } from '../lib/client'
import { LINK } from '../lib/labels'
import type { AdminBanner, AdminCollection } from '../types'

type Draft = Omit<AdminBanner, 'id' | 'image_id'> & { id?: number; image_id: number | null }
const blank = (): Draft => ({ image_id: null, image: null, link_type: 'none', link_id: null, starts_at: null, ends_at: null, sort_order: 0, is_active: true })

/** Home page banners: a picture (4:5, e.g. 1200×1500 — the Mini App shows it full width), where a tap leads
 *  (a product, category, brand, collection or nowhere), an optional period and an order. */
export default function Banners() {
  const { data: list = [], isPending } = useQuery({ queryKey: ['banners'], queryFn: () => api<AdminBanner[]>('/admin/banners') })
  const { data: categories = [] } = useCategories()
  const { data: brands = [] } = useBrands()
  const { data: collections = [] } = useQuery({ queryKey: ['collections'], queryFn: () => api<AdminCollection[]>('/admin/collections') })
  const productName = useProductNames(list.filter(b => b.link_type === 'product' && b.link_id).map(b => b.link_id!))
  const [draft, setDraft] = useState<Draft | null>(null)
  const save = useAction((d: Draft) => {
    const body = { image_id: d.image_id, link_type: d.link_type, link_id: d.link_type === 'none' ? null : d.link_id, starts_at: d.starts_at, ends_at: d.ends_at, sort_order: d.sort_order, is_active: d.is_active }
    return d.id ? api(`/admin/banners/${d.id}`, { method: 'PATCH', body }) : api('/admin/banners', { body })
  }, ['banners'], 'Saqlandi')
  const remove = useAction((id: number) => api(`/admin/banners/${id}`, { method: 'DELETE' }), ['banners'], 'Oʻchirildi')

  const target = (type: LinkType, id: number | null): string => {
    if (type === 'none' || id === null) return LINK.none
    const name = { product: () => productName(id), category: () => categories.find(c => c.id === id)?.name, brand: () => brands.find(b => b.id === id)?.name, collection: () => collections.find(c => c.id === id)?.title }[type]()
    return `${LINK[type]}: ${name ?? `#${id}`}`
  }
  const options: Record<Exclude<LinkType, 'none' | 'product'>, { id: number; name: string }[]> = {
    category: categoryTree(categories).map(c => ({ id: c.id, name: `${'— '.repeat(c.depth)}${c.name}` })),
    brand: brands.map(b => ({ id: b.id, name: b.name })),
    collection: collections.map(c => ({ id: c.id, name: c.title })),
  }
  const ready = !!draft?.image_id && (draft.link_type === 'none' || draft.link_id !== null)

  return (
    <>
      <PageTitle title="Bannerlar"><Button onClick={() => setDraft(blank())}><Plus className="size-4" />Yangi banner</Button></PageTitle>
      <Card>
        {isPending ? <Loading /> : !list.length ? <Empty icon={Image} text="Hali banner yoʻq" /> : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...list].sort((a, b) => a.sort_order - b.sort_order).map(b => (
              <div key={b.id} className={`flex gap-3 rounded-2xl border border-edge p-3 ${b.is_active ? '' : 'opacity-60'}`}>
                {b.image ? <img src={b.image} alt="" className="aspect-[4/5] w-24 rounded-xl object-cover" /> : <span className="aspect-[4/5] w-24 rounded-xl bg-fill" />}
                <div className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
                  <p className="font-medium">{target(b.link_type, b.link_id)}</p>
                  <p className="text-xs text-muted">Tartib {b.sort_order}</p>
                  {(b.starts_at || b.ends_at) && <p className="text-xs text-muted">{b.starts_at ? formatDate(b.starts_at) : '…'} — {b.ends_at ? formatDate(b.ends_at) : '…'}</p>}
                  {!b.is_active && <Badge tone="bg-fill text-muted">Nofaol</Badge>}
                  <div className="mt-auto flex gap-1">
                    <Button kind="ghost" small aria-label="Tahrirlash" onClick={() => setDraft(b)}><Pencil className="size-4" /></Button>
                    <Button kind="ghost" small aria-label="Oʻchirish" onClick={() => window.confirm('Banner oʻchirilsinmi? Rasmi ham oʻchadi.') && remove.mutate(b.id)}><Trash2 className="size-4" /></Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={!!draft} wide title={draft?.id ? 'Bannerni tahrirlash' : 'Yangi banner'} onClose={() => setDraft(null)}
        footer={<Button loading={save.isPending} disabled={!ready} onClick={() => draft && save.mutate(draft, { onSuccess: () => setDraft(null) })}>Saqlash</Button>}>
        {draft && (
          <div className="grid gap-5 sm:grid-cols-[auto_1fr]">
            <Field label="Rasm (4:5)"><ImageInput wide url={draft.image} onChange={m => setDraft({ ...draft, image_id: m?.id ?? null, image: m?.url ?? null })} /></Field>
            <div className="flex flex-col gap-4">
              <Field label="Bosilganda qayerga">
                <select value={draft.link_type} onChange={e => setDraft({ ...draft, link_type: e.target.value as LinkType, link_id: null })} className={inputClass}>
                  {(Object.keys(LINK) as LinkType[]).map(type => <option key={type} value={type}>{LINK[type]}</option>)}
                </select>
              </Field>
              {draft.link_type === 'product' && <ProductPicker value={draft.link_id ? [draft.link_id] : []} onChange={ids => setDraft({ ...draft, link_id: ids[0] ?? null })} />}
              {draft.link_type !== 'none' && draft.link_type !== 'product' && (
                <select aria-label={LINK[draft.link_type]} value={draft.link_id ?? ''} onChange={e => setDraft({ ...draft, link_id: e.target.value ? Number(e.target.value) : null })} className={inputClass}>
                  <option value="">Tanlang</option>
                  {options[draft.link_type].map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Boshlanishi"><input type="datetime-local" value={toLocalInput(draft.starts_at)} onChange={e => setDraft({ ...draft, starts_at: fromLocalInput(e.target.value) })} className={inputClass} /></Field>
                <Field label="Tugashi"><input type="datetime-local" value={toLocalInput(draft.ends_at)} onChange={e => setDraft({ ...draft, ends_at: fromLocalInput(e.target.value) })} className={inputClass} /></Field>
              </div>
              <div className="flex items-end justify-between gap-4">
                <Field label="Tartib raqami"><input inputMode="numeric" value={draft.sort_order} onChange={e => setDraft({ ...draft, sort_order: Number(e.target.value.replace(/\D/g, '')) || 0 })} className={`${inputClass} w-28!`} /></Field>
                <Toggle label="Faol" on={draft.is_active} onChange={on => setDraft({ ...draft, is_active: on })} />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
