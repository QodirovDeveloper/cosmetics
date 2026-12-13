/* How many pieces there are, by colour (variants): each colour has its own count and pictures; the price is the
   product's. A product without colours is one row with an empty colour name and just its count (200 lipsticks). Variants are never deleted, only switched off, and at
   least one must stay on (variant_required); colour names must not repeat (conflict). */
import { Plus, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { api } from '@shared/api'
import { useAction } from '../lib/client'
import type { AdminProduct, AdminVariant, VariantInput } from '../types'
import { Button, inputClass, Toggle } from './ui'

export interface DraftVariant { color: string; color_hex: string; stock: string }
export const emptyVariant = (): DraftVariant => ({ color: '', color_hex: '', stock: '' })
/** The form's text → the API's body (a hex code only for a named colour). */
export const toVariantInput = (v: DraftVariant): VariantInput => ({
  color: v.color.trim() || null,
  color_hex: v.color.trim() && v.color_hex ? v.color_hex : null,
  stock: Number(v.stock) || 0,
})

const GRID = 'grid grid-cols-[1fr_48px_96px] items-center gap-2 sm:grid-cols-[1fr_48px_120px_auto]'

/** Column names over the rows. */
function Head() {
  return (
    <div className={`${GRID} text-xs font-medium text-muted`}>
      <span>Rang nomi (ixtiyoriy)</span><span>Rang</span><span>Soni, dona</span>
    </div>
  )
}

function Row({ value, onChange, children }: { value: DraftVariant; onChange: (patch: Partial<DraftVariant>) => void; children?: ReactNode }) {
  return (
    <div className={GRID}>
      <input placeholder="Masalan: Qizil" aria-label="Rang nomi" value={value.color} maxLength={60} onChange={e => onChange({ color: e.target.value })} className={inputClass} />
      <input type="color" aria-label="Rang kodi" value={value.color_hex || '#e8566f'} onChange={e => onChange({ color_hex: e.target.value })}
        className={`h-10 w-12 cursor-pointer rounded-xl border border-line bg-elevated p-1 ${value.color_hex ? '' : 'opacity-40'}`} />
      <input inputMode="numeric" aria-label="Soni, dona" placeholder="200" value={value.stock} onChange={e => onChange({ stock: e.target.value.replace(/\D/g, '').slice(0, 7) })} className={inputClass} />
      <div className="col-span-3 flex items-center gap-2 sm:col-span-1">{children}</div>
    </div>
  )
}

/** A new product's colours, sent together with it. */
export function DraftVariants({ value, onChange }: { value: DraftVariant[]; onChange: (value: DraftVariant[]) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted">Rangi boʻlmasa, rang nomini boʻsh qoldiring va faqat sonini yozing. Har xil ranglar boʻlsa, har biri alohida qator.</p>
      <Head />
      {value.map((v, i) => (
        <Row key={i} value={v} onChange={patch => onChange(value.map((x, j) => (j === i ? { ...x, ...patch } : x)))}>
          <Button kind="ghost" small aria-label="Olib tashlash" disabled={value.length === 1} onClick={() => onChange(value.filter((_, j) => j !== i))}><Trash2 className="size-4" /></Button>
        </Row>
      ))}
      <Button kind="outline" small className="self-start" onClick={() => onChange([...value, emptyVariant()])}><Plus className="size-4" />Yana rang qoʻshish</Button>
    </div>
  )
}

/** An existing product's colours: each row is saved on its own; a new colour is added at once. */
export function VariantsEditor({ product }: { product: AdminProduct }) {
  const [draft, setDraft] = useState(emptyVariant)
  const add = useAction((v: VariantInput) => api<AdminProduct>(`/admin/products/${product.id}/variants`, { body: v }), ['product', 'products'], 'Rang qoʻshildi')
  return (
    <div className="flex flex-col gap-2">
      <Head />
      {product.variants.map(v => <LiveRow key={v.id} variant={v} />)}
      <div className="mt-2 border-t border-edge pt-3">
        <p className="mb-2 text-xs font-semibold text-muted">Yangi rang</p>
        <Row value={draft} onChange={patch => setDraft(d => ({ ...d, ...patch }))}>
          <Button small loading={add.isPending} disabled={!draft.color.trim() || draft.stock === ''} onClick={() => add.mutate(toVariantInput(draft), { onSuccess: () => setDraft(emptyVariant()) })}>
            <Plus className="size-4" />Qoʻshish
          </Button>
        </Row>
      </div>
    </div>
  )
}

function LiveRow({ variant }: { variant: AdminVariant }) {
  const initial: DraftVariant = { color: variant.color ?? '', color_hex: variant.color_hex ?? '', stock: String(variant.stock) }
  const [value, setValue] = useState(initial)
  const save = useAction((patch: VariantInput) => api<AdminProduct>(`/admin/variants/${variant.id}`, { method: 'PATCH', body: patch }), ['product', 'products'], 'Saqlandi')
  const changed = JSON.stringify(value) !== JSON.stringify(initial)
  return (
    <div className={variant.is_active ? '' : 'opacity-60'}>
      <Row value={value} onChange={patch => setValue(v => ({ ...v, ...patch }))}>
        <Toggle label={variant.is_active ? 'Faol' : 'Nofaol'} on={variant.is_active} disabled={save.isPending} onChange={on => save.mutate({ is_active: on })} />
        {changed && <Button small loading={save.isPending} disabled={value.stock === ''} onClick={() => save.mutate(toVariantInput(value))}>Saqlash</Button>}
      </Row>
    </div>
  )
}
