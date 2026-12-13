import { useQuery } from '@tanstack/react-query'
import { LayoutGrid, ListOrdered, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { api } from '@shared/api'
import { formatDate, fromLocalInput, toLocalInput } from '@shared/format'
import ImageInput from '../components/ImageInput'
import ProductPicker from '../components/ProductPicker'
import { Badge, Button, Card, Empty, Field, inputClass, Loading, Modal, PageTitle, Toggle } from '../components/ui'
import { useAction } from '../lib/client'
import type { AdminCollection } from '../types'

type Draft = Omit<AdminCollection, 'id' | 'product_ids'> & { id?: number }
const blank = (): Draft => ({ title: '', image_id: null, image: null, starts_at: null, ends_at: null, show_on_home: true, sort_order: 0, is_active: true })

/** Collections ("Yangi kelganlar", "Chegirmalar"…): shown on the home page in their order; one with a picture or
 *  an end time becomes the large promo block with a countdown. Products are picked and ordered by hand. */
export default function Collections() {
  const { data: list = [], isPending } = useQuery({ queryKey: ['collections'], queryFn: () => api<AdminCollection[]>('/admin/collections') })
  const [draft, setDraft] = useState<Draft | null>(null)
  const [picking, setPicking] = useState<AdminCollection | null>(null)
  const [ids, setIds] = useState<number[]>([])
  const save = useAction((d: Draft) => {
    const body = { title: d.title.trim(), image_id: d.image_id, starts_at: d.starts_at, ends_at: d.ends_at, show_on_home: d.show_on_home, sort_order: d.sort_order, is_active: d.is_active }
    return d.id ? api(`/admin/collections/${d.id}`, { method: 'PATCH', body }) : api('/admin/collections', { body })
  }, ['collections'], 'Saqlandi')
  const saveProducts = useAction(() => api(`/admin/collections/${picking?.id}/products`, { method: 'PUT', body: { product_ids: ids } }), ['collections'], 'Mahsulotlar saqlandi')
  const remove = useAction((id: number) => api(`/admin/collections/${id}`, { method: 'DELETE' }), ['collections'], 'Oʻchirildi')
  const period = (c: AdminCollection) => [c.starts_at && `${formatDate(c.starts_at)} dan`, c.ends_at && `${formatDate(c.ends_at)} gacha`].filter(Boolean).join(' ')

  return (
    <>
      <PageTitle title="Toʻplamlar"><Button onClick={() => setDraft(blank())}><Plus className="size-4" />Yangi toʻplam</Button></PageTitle>
      <Card>
        {isPending ? <Loading /> : !list.length ? <Empty icon={LayoutGrid} text="Hali toʻplam yoʻq" /> : (
          <ul className="divide-y divide-edge">
            {[...list].sort((a, b) => a.sort_order - b.sort_order).map(c => (
              <li key={c.id} className={`flex flex-wrap items-center gap-3 py-3 ${c.is_active ? '' : 'opacity-60'}`}>
                {c.image ? <img src={c.image} alt="" className="size-12 rounded-xl object-cover" /> : <span className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand"><LayoutGrid className="size-5" /></span>}
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{c.title}</p>
                  <p className="text-xs text-muted">{c.product_ids.length} ta mahsulot · tartib {c.sort_order}{period(c) ? ` · ${period(c)}` : ''}</p>
                </div>
                {c.show_on_home && <Badge tone="bg-brand-soft text-brand">Bosh sahifada</Badge>}
                {!c.is_active && <Badge tone="bg-fill text-muted">Nofaol</Badge>}
                <Button kind="outline" small onClick={() => { setIds(c.product_ids); setPicking(c) }}><ListOrdered className="size-4" />Mahsulotlar</Button>
                <Button kind="ghost" small aria-label="Tahrirlash" onClick={() => setDraft(c)}><Pencil className="size-4" /></Button>
                <Button kind="ghost" small aria-label="Oʻchirish" onClick={() => window.confirm(`«${c.title}» oʻchirilsinmi? Mahsulotlar oʻchmaydi; toʻplamga bogʻlangan banner havolasiz qoladi.`) && remove.mutate(c.id)}><Trash2 className="size-4" /></Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal open={!!draft} title={draft?.id ? 'Toʻplamni tahrirlash' : 'Yangi toʻplam'} onClose={() => setDraft(null)}
        footer={<Button loading={save.isPending} disabled={!draft?.title.trim()} onClick={() => draft && save.mutate(draft, { onSuccess: () => setDraft(null) })}>Saqlash</Button>}>
        {draft && (
          <div className="flex flex-col gap-4">
            <Field label="Nomi"><input value={draft.title} maxLength={100} onChange={e => setDraft({ ...draft, title: e.target.value })} className={inputClass} /></Field>
            <Field label="Rasm (ixtiyoriy)" hint="Rasm berilsa, bosh sahifada katta aksiya bloki boʻladi">
              <ImageInput url={draft.image} onChange={m => setDraft({ ...draft, image_id: m?.id ?? null, image: m?.url ?? null })} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Boshlanishi" hint="Toshkent vaqti"><input type="datetime-local" value={toLocalInput(draft.starts_at)} onChange={e => setDraft({ ...draft, starts_at: fromLocalInput(e.target.value) })} className={inputClass} /></Field>
              <Field label="Tugashi" hint="Berilsa, taymer chiqadi"><input type="datetime-local" value={toLocalInput(draft.ends_at)} onChange={e => setDraft({ ...draft, ends_at: fromLocalInput(e.target.value) })} className={inputClass} /></Field>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <Field label="Tartib raqami"><input inputMode="numeric" value={draft.sort_order} onChange={e => setDraft({ ...draft, sort_order: Number(e.target.value.replace(/\D/g, '')) || 0 })} className={`${inputClass} w-28!`} /></Field>
              <Toggle label="Bosh sahifada" on={draft.show_on_home} onChange={on => setDraft({ ...draft, show_on_home: on })} />
              <Toggle label="Faol" on={draft.is_active} onChange={on => setDraft({ ...draft, is_active: on })} />
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!picking} wide title={`«${picking?.title ?? ''}» mahsulotlari`} onClose={() => setPicking(null)}
        footer={<Button loading={saveProducts.isPending} onClick={() => saveProducts.mutate(undefined, { onSuccess: () => setPicking(null) })}>Saqlash</Button>}>
        <ProductPicker many value={ids} onChange={setIds} />
      </Modal>
    </>
  )
}
