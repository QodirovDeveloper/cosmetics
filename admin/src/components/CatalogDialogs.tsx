/* The category and brand forms. Their own pages use them to add and edit; the product editor opens them from the
   "+" next to its selects, and a new category or brand made there is picked for the product right away. */
import { api } from '@shared/api'
import { categoryTree, useAction, useCategories } from '../lib/client'
import type { AdminBrand, Category } from '../types'
import ImageInput from './ImageInput'
import { Button, Field, inputClass, Modal, Toggle } from './ui'

export type CategoryDraft = { id?: number; name: string; parent_id: string; image_id: number | null; image: string | null; sort_order: string; is_active: boolean }
export type BrandDraft = { id?: number; name: string; logo_id: number | null; logo: string | null; is_active: boolean }

export const newCategory = (): CategoryDraft => ({ name: '', parent_id: '', image_id: null, image: null, sort_order: '0', is_active: true })
export const editCategory = (c: Category): CategoryDraft =>
  ({ id: c.id, name: c.name, parent_id: c.parent_id ? String(c.parent_id) : '', image_id: c.image_id, image: c.image, sort_order: String(c.sort_order), is_active: c.is_active })
export const newBrand = (): BrandDraft => ({ name: '', logo_id: null, logo: null, is_active: true })
export const editBrand = (b: AdminBrand): BrandDraft => ({ id: b.id, name: b.name, logo_id: b.logo_id, logo: b.logo, is_active: b.is_active })

/** The open form's draft lives in the caller: null closes it; onSaved gets what the server saved. */
type DialogProps<D, R> = { draft: D | null; onChange: (draft: D | null) => void; onSaved?: (saved: R) => void }

export function CategoryDialog({ draft, onChange, onSaved }: DialogProps<CategoryDraft, Category>) {
  const { data: all = [] } = useCategories()
  const save = useAction((d: CategoryDraft) => {
    const body = { name: d.name.trim(), parent_id: d.parent_id ? Number(d.parent_id) : null, image_id: d.image_id, sort_order: Number(d.sort_order) || 0, is_active: d.is_active }
    return d.id ? api<Category>(`/admin/categories/${d.id}`, { method: 'PATCH', body }) : api<Category>('/admin/categories', { body })
  }, ['categories'], 'Saqlandi')
  const tree = categoryTree(all)
  /* a category cannot move under itself or one of its own children */
  const below = (id: number): number[] => all.filter(c => c.parent_id === id).flatMap(c => [c.id, ...below(c.id)])
  const parents = draft?.id ? tree.filter(c => c.id !== draft.id && !below(draft.id!).includes(c.id)) : tree
  const set = (patch: Partial<CategoryDraft>) => draft && onChange({ ...draft, ...patch })

  return (
    <Modal open={!!draft} title={draft?.id ? 'Kategoriyani tahrirlash' : 'Yangi kategoriya'} onClose={() => onChange(null)}
      footer={<Button loading={save.isPending} disabled={!draft?.name.trim()} onClick={() => draft && save.mutate(draft, { onSuccess: saved => { onChange(null); onSaved?.(saved) } })}>Saqlash</Button>}>
      {draft && (
        <div className="flex flex-col gap-4">
          <Field label="Nomi"><input value={draft.name} maxLength={100} autoFocus onChange={e => set({ name: e.target.value })} className={inputClass} /></Field>
          <Field label="Ota kategoriya">
            <select value={draft.parent_id} onChange={e => set({ parent_id: e.target.value })} className={inputClass}>
              <option value="">— Yuqori daraja —</option>
              {parents.map(c => <option key={c.id} value={c.id}>{'— '.repeat(c.depth)}{c.name}</option>)}
            </select>
          </Field>
          <Field label="Rasm (ixtiyoriy)"><ImageInput url={draft.image} onChange={m => set({ image_id: m?.id ?? null, image: m?.url ?? null })} /></Field>
          <div className="flex items-end justify-between gap-4">
            <Field label="Tartib raqami" hint="Kichigi oldinda"><input inputMode="numeric" value={draft.sort_order} onChange={e => set({ sort_order: e.target.value.replace(/[^\d-]/g, '') })} className={`${inputClass} w-28!`} /></Field>
            <Toggle label="Faol" on={draft.is_active} onChange={on => set({ is_active: on })} />
          </div>
        </div>
      )}
    </Modal>
  )
}

export function BrandDialog({ draft, onChange, onSaved }: DialogProps<BrandDraft, AdminBrand>) {
  const save = useAction((d: BrandDraft) => {
    const body = { name: d.name.trim(), logo_id: d.logo_id, is_active: d.is_active }
    return d.id ? api<AdminBrand>(`/admin/brands/${d.id}`, { method: 'PATCH', body }) : api<AdminBrand>('/admin/brands', { body })
  }, ['brands'], 'Saqlandi')
  const set = (patch: Partial<BrandDraft>) => draft && onChange({ ...draft, ...patch })

  return (
    <Modal open={!!draft} title={draft?.id ? 'Brendni tahrirlash' : 'Yangi brend'} onClose={() => onChange(null)}
      footer={<Button loading={save.isPending} disabled={!draft?.name.trim()} onClick={() => draft && save.mutate(draft, { onSuccess: saved => { onChange(null); onSaved?.(saved) } })}>Saqlash</Button>}>
      {draft && (
        <div className="flex flex-col gap-4">
          <Field label="Nomi"><input value={draft.name} maxLength={100} autoFocus onChange={e => set({ name: e.target.value })} className={inputClass} /></Field>
          <Field label="Logotip (ixtiyoriy)"><ImageInput url={draft.logo} onChange={m => set({ logo_id: m?.id ?? null, logo: m?.url ?? null })} /></Field>
          <Toggle label="Faol" on={draft.is_active} onChange={on => set({ is_active: on })} />
        </div>
      )}
    </Modal>
  )
}
