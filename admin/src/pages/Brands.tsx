import { Pencil, Plus, Tag, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { api } from '@shared/api'
import ImageInput from '../components/ImageInput'
import { Badge, Button, Card, Empty, Field, inputClass, Loading, Modal, PageTitle, Toggle } from '../components/ui'
import { useAction, useBrands } from '../lib/client'
import type { AdminBrand } from '../types'

type Draft = { id?: number; name: string; logo_id: number | null; logo: string | null; is_active: boolean }

/** Brands: name (unique, case-insensitive), logo, on/off. A brand with products cannot be deleted. */
export default function Brands() {
  const { data: brands = [], isPending } = useBrands()
  const [draft, setDraft] = useState<Draft | null>(null)
  const save = useAction((d: Draft) => {
    const body = { name: d.name.trim(), logo_id: d.logo_id, is_active: d.is_active }
    return d.id ? api(`/admin/brands/${d.id}`, { method: 'PATCH', body }) : api('/admin/brands', { body })
  }, ['brands'], 'Saqlandi')
  const remove = useAction((id: number) => api(`/admin/brands/${id}`, { method: 'DELETE' }), ['brands'], 'Oʻchirildi')
  const edit = (b: AdminBrand) => setDraft({ id: b.id, name: b.name, logo_id: b.logo_id, logo: b.logo, is_active: b.is_active })

  return (
    <>
      <PageTitle title="Brendlar"><Button onClick={() => setDraft({ name: '', logo_id: null, logo: null, is_active: true })}><Plus className="size-4" />Yangi brend</Button></PageTitle>
      <Card>
        {isPending ? <Loading /> : !brands.length ? <Empty icon={Tag} text="Hali brend yoʻq" /> : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {brands.map(b => (
              <div key={b.id} className={`flex items-center gap-3 rounded-2xl border border-edge p-3 ${b.is_active ? '' : 'opacity-60'}`}>
                {b.logo ? <img src={b.logo} alt="" className="size-12 rounded-xl bg-fill object-contain" /> : <span className="grid size-12 place-items-center rounded-xl bg-fill text-sm font-bold">{b.name.slice(0, 2).toUpperCase()}</span>}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{b.name}</p>
                  {!b.is_active && <Badge tone="bg-fill text-muted">Nofaol</Badge>}
                </div>
                <Button kind="ghost" small aria-label="Tahrirlash" onClick={() => edit(b)}><Pencil className="size-4" /></Button>
                <Button kind="ghost" small aria-label="Oʻchirish" onClick={() => window.confirm(`«${b.name}» oʻchirilsinmi?`) && remove.mutate(b.id)}><Trash2 className="size-4" /></Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={!!draft} title={draft?.id ? 'Brendni tahrirlash' : 'Yangi brend'} onClose={() => setDraft(null)}
        footer={<Button loading={save.isPending} disabled={!draft?.name.trim()} onClick={() => draft && save.mutate(draft, { onSuccess: () => setDraft(null) })}>Saqlash</Button>}>
        {draft && (
          <div className="flex flex-col gap-4">
            <Field label="Nomi"><input value={draft.name} maxLength={100} onChange={e => setDraft({ ...draft, name: e.target.value })} className={inputClass} /></Field>
            <Field label="Logotip (ixtiyoriy)"><ImageInput url={draft.logo} onChange={m => setDraft({ ...draft, logo_id: m?.id ?? null, logo: m?.url ?? null })} /></Field>
            <Toggle label="Faol" on={draft.is_active} onChange={on => setDraft({ ...draft, is_active: on })} />
          </div>
        )}
      </Modal>
    </>
  )
}
