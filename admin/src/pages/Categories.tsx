import { FolderTree, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { api } from '@shared/api'
import ImageInput from '../components/ImageInput'
import { Badge, Button, Card, Empty, Field, inputClass, Loading, Modal, PageTitle, Toggle } from '../components/ui'
import { categoryTree, useAction, useCategories } from '../lib/client'
import type { Category } from '../types'

type Draft = { id?: number; name: string; parent_id: string; image_id: number | null; image: string | null; sort_order: string; is_active: boolean }
const blank = (): Draft => ({ name: '', parent_id: '', image_id: null, image: null, sort_order: '0', is_active: true })

/** The category tree (built from the flat list by parent_id). A category with products or subcategories cannot
 *  be deleted (409 not_empty) — switch it off instead; a switched-off category hides its products too. */
export default function Categories() {
  const { data: all = [], isPending } = useCategories()
  const [draft, setDraft] = useState<Draft | null>(null)
  const save = useAction((d: Draft) => {
    const body = { name: d.name.trim(), parent_id: d.parent_id ? Number(d.parent_id) : null, image_id: d.image_id, sort_order: Number(d.sort_order) || 0, is_active: d.is_active }
    return d.id ? api(`/admin/categories/${d.id}`, { method: 'PATCH', body }) : api('/admin/categories', { body })
  }, ['categories'], 'Saqlandi')
  const remove = useAction((id: number) => api(`/admin/categories/${id}`, { method: 'DELETE' }), ['categories'], 'Oʻchirildi')
  const tree = categoryTree(all)

  /** a category cannot move under itself or one of its own children */
  const descendants = (id: number): number[] => all.filter(c => c.parent_id === id).flatMap(c => [c.id, ...descendants(c.id)])
  const parentOptions = draft?.id ? tree.filter(c => c.id !== draft.id && !descendants(draft.id!).includes(c.id)) : tree
  const edit = (c: Category) => setDraft({ id: c.id, name: c.name, parent_id: c.parent_id ? String(c.parent_id) : '', image_id: c.image_id, image: c.image, sort_order: String(c.sort_order), is_active: c.is_active })

  return (
    <>
      <PageTitle title="Kategoriyalar"><Button onClick={() => setDraft(blank())}><Plus className="size-4" />Yangi kategoriya</Button></PageTitle>
      <Card>
        {isPending ? <Loading /> : !tree.length ? <Empty icon={FolderTree} text="Hali kategoriya yoʻq" /> : (
          <ul className="divide-y divide-edge">
            {tree.map(c => (
              <li key={c.id} className={`flex items-center gap-3 py-2.5 ${c.is_active ? '' : 'opacity-60'}`} style={{ paddingLeft: c.depth * 28 }}>
                {c.image ? <img src={c.image} alt="" className="size-10 rounded-xl object-cover" /> : <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand"><FolderTree className="size-4" /></span>}
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-muted">#{c.id} · tartib {c.sort_order}</p>
                </div>
                {!c.is_active && <Badge tone="bg-fill text-muted">Nofaol</Badge>}
                <Button kind="ghost" small aria-label="Tahrirlash" onClick={() => edit(c)}><Pencil className="size-4" /></Button>
                <Button kind="ghost" small aria-label="Oʻchirish" onClick={() => window.confirm(`«${c.name}» oʻchirilsinmi?`) && remove.mutate(c.id)}><Trash2 className="size-4" /></Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal open={!!draft} title={draft?.id ? 'Kategoriyani tahrirlash' : 'Yangi kategoriya'} onClose={() => setDraft(null)}
        footer={<Button loading={save.isPending} disabled={!draft?.name.trim()} onClick={() => draft && save.mutate(draft, { onSuccess: () => setDraft(null) })}>Saqlash</Button>}>
        {draft && (
          <div className="flex flex-col gap-4">
            <Field label="Nomi"><input value={draft.name} maxLength={100} onChange={e => setDraft({ ...draft, name: e.target.value })} className={inputClass} /></Field>
            <Field label="Ota kategoriya">
              <select value={draft.parent_id} onChange={e => setDraft({ ...draft, parent_id: e.target.value })} className={inputClass}>
                <option value="">— Yuqori daraja —</option>
                {parentOptions.map(c => <option key={c.id} value={c.id}>{'— '.repeat(c.depth)}{c.name}</option>)}
              </select>
            </Field>
            <Field label="Rasm (ixtiyoriy)"><ImageInput url={draft.image} onChange={m => setDraft({ ...draft, image_id: m?.id ?? null, image: m?.url ?? null })} /></Field>
            <div className="flex items-end justify-between gap-4">
              <Field label="Tartib raqami" hint="Kichigi oldinda"><input inputMode="numeric" value={draft.sort_order} onChange={e => setDraft({ ...draft, sort_order: e.target.value.replace(/[^\d-]/g, '') })} className={`${inputClass} w-28!`} /></Field>
              <Toggle label="Faol" on={draft.is_active} onChange={on => setDraft({ ...draft, is_active: on })} />
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
