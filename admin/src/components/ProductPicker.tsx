import { useQueries, useQuery } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { api } from '@shared/api'
import type { Page } from '@shared/types'
import type { AdminProduct, AdminProductRow } from '../types'
import { Button, SearchInput } from './ui'

/** The names of chosen products: the backend has no "many by id" call, so each is read once (and cached). */
export function useProductNames(ids: number[]) {
  const answers = useQueries({ queries: ids.map(id => ({ queryKey: ['product', id], queryFn: () => api<AdminProduct>(`/admin/products/${id}`), staleTime: 300_000 })) })
  return (id: number) => answers[ids.indexOf(id)]?.data?.name ?? `#${id}`
}

/** Search products and pick them: `many` keeps an ordered list (a collection), otherwise one product (a banner). */
export default function ProductPicker({ value, onChange, many = false }: { value: number[]; onChange: (ids: number[]) => void; many?: boolean }) {
  const [q, setQ] = useState('')
  const found = useQuery({
    queryKey: ['products', 'pick', q],
    queryFn: () => api<Page<AdminProductRow>>('/admin/products', { query: { q: q || undefined, limit: 20 } }),
  })
  const name = useProductNames(value)
  const move = (i: number, by: number) => {
    const next = [...value]
    ;[next[i], next[i + by]] = [next[i + by], next[i]]
    onChange(next)
  }

  return (
    <div className="flex flex-col gap-3">
      {value.length > 0 && (
        <ol className="flex flex-col divide-y divide-edge rounded-2xl border border-edge">
          {value.map((id, i) => (
            <li key={id} className="flex items-center gap-2 px-3 py-2 text-sm">
              {many && <span className="w-6 text-xs text-muted">{i + 1}.</span>}
              <span className="min-w-0 flex-1 truncate">{name(id)}</span>
              {many && <Button kind="ghost" small aria-label="Yuqoriga" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp className="size-3.5" /></Button>}
              {many && <Button kind="ghost" small aria-label="Pastga" disabled={i === value.length - 1} onClick={() => move(i, 1)}><ArrowDown className="size-3.5" /></Button>}
              <Button kind="ghost" small aria-label="Olib tashlash" onClick={() => onChange(value.filter(x => x !== id))}><X className="size-3.5" /></Button>
            </li>
          ))}
        </ol>
      )}
      <SearchInput value={q} onChange={setQ} placeholder="Mahsulot qidirish" />
      <ul className="flex max-h-60 flex-col overflow-y-auto">
        {found.data?.items.filter(p => !value.includes(p.id)).map(p => (
          <li key={p.id}>
            <button type="button" onClick={() => onChange(many ? [...value, p.id] : [p.id])} className="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm hover:bg-fill">
              {p.image ? <img src={p.image} alt="" className="size-9 rounded-lg bg-fill object-contain" /> : <span className="size-9 rounded-lg bg-fill" />}
              <span className="min-w-0 flex-1 truncate">{p.name}</span>
              <Plus className="size-4 text-brand" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
