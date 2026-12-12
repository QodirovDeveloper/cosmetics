import { useQuery } from '@tanstack/react-query'
import { History } from 'lucide-react'
import { useState } from 'react'
import { api } from '@shared/api'
import { formatDate } from '@shared/format'
import { Card, Empty, inputClass, Loading, PageTitle, Pagination, Table, TD } from '../components/ui'
import { usePage } from '../lib/client'
import type { AuditEntry, Staff } from '../types'

const ENTITIES = ['order', 'product', 'variant', 'category', 'brand', 'media', 'collection', 'banner', 'review', 'user', 'staff', 'broadcast', 'bot_admin']

/** Who did what and when: every change by staff (in the panel or with the Telegram group's buttons). */
export default function Audit() {
  const [filters, setFilters] = useState({ staff_id: '', entity: '', entity_id: '', from: '', to: '' })
  const [page, setPage] = useState(0)
  const { data: staff = [] } = useQuery({ queryKey: ['staff'], queryFn: () => api<Staff[]>('/admin/staff') })
  const list = usePage<AuditEntry>('audit', '/admin/audit', {
    staff_id: filters.staff_id || undefined, entity: filters.entity || undefined, entity_id: filters.entity_id || undefined,
    from: filters.from || undefined, to: filters.to || undefined,
  }, page)
  const set = (key: keyof typeof filters, value: string) => { setFilters(f => ({ ...f, [key]: value })); setPage(0) }

  return (
    <>
      <PageTitle title="Audit jurnali" />
      <Card>
        <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          <select aria-label="Xodim" value={filters.staff_id} onChange={e => set('staff_id', e.target.value)} className={inputClass}>
            <option value="">Barcha xodimlar</option>
            {staff.map(s => <option key={s.id} value={s.id}>{s.full_name}</option>)}
          </select>
          <select aria-label="Obyekt" value={filters.entity} onChange={e => set('entity', e.target.value)} className={inputClass}>
            <option value="">Barcha obyektlar</option>
            {ENTITIES.map(e => <option key={e} value={e}>{e}</option>)}
          </select>
          <input inputMode="numeric" placeholder="Obyekt ID" value={filters.entity_id} onChange={e => set('entity_id', e.target.value.replace(/\D/g, ''))} className={inputClass} />
          <input type="date" aria-label="Sanadan" value={filters.from} onChange={e => set('from', e.target.value)} className={inputClass} />
          <input type="date" aria-label="Sanagacha" value={filters.to} onChange={e => set('to', e.target.value)} className={inputClass} />
        </div>
        {list.isPending ? <Loading /> : !list.data?.items.length ? <Empty icon={History} text="Yozuv topilmadi" /> : (
          <Table head={['Vaqt', 'Xodim', 'Amal', 'Obyekt', 'Tafsilot']}>
            {list.data.items.map(a => (
              <tr key={a.id}>
                <td className={`${TD} whitespace-nowrap text-muted`}>{formatDate(a.created_at)}</td>
                <td className={TD}>{a.staff ? a.staff.full_name : <span className="text-muted">Telegram guruh / tizim</span>}</td>
                <td className={`${TD} font-medium`}>{a.action}</td>
                <td className={`${TD} whitespace-nowrap`}>{a.entity}{a.entity_id !== null ? ` #${a.entity_id}` : ''}</td>
                <td className={TD}>
                  {Object.keys(a.details).length > 0 && (
                    <details>
                      <summary className="cursor-pointer text-xs text-brand">Koʻrish</summary>
                      <pre className="mt-1 max-w-md overflow-x-auto rounded-xl bg-fill p-2 text-[11px]">{JSON.stringify(a.details, null, 2)}</pre>
                    </details>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        )}
        <Pagination page={page} total={list.data?.total ?? 0} onPage={setPage} />
      </Card>
    </>
  )
}
