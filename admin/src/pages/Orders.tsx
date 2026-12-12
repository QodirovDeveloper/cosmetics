import { ClipboardList, FileDown, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import type { OrderStatus } from '@shared/types'
import OrdersTable from '../components/OrdersTable'
import { Button, Card, Empty, inputClass, Loading, PageTitle, Pagination, SearchInput } from '../components/ui'
import { useStaff } from '../lib/auth'
import { usePage } from '../lib/client'
import { download } from '../lib/files'
import { STATUS, STATUSES } from '../lib/labels'
import { showError } from '../lib/toast'
import type { AdminOrder } from '../types'

/** The operator's main screen (FRONTEND.md, task 10): filters in the address, a page of orders, refreshed every
 *  30 s. The admin can take the same selection as an Excel file. */
export default function Orders() {
  const [params, setParams] = useSearchParams()
  const staff = useStaff()
  const status = params.get('status') as OrderStatus | null
  const q = params.get('q') ?? ''
  const from = params.get('from') ?? ''
  const to = params.get('to') ?? ''
  const page = Number(params.get('page') ?? 0)
  const filters = { status, q: q || undefined, from: from || undefined, to: to || undefined }
  const list = usePage<AdminOrder>('orders', '/admin/orders', filters, page, { refetchInterval: 30_000 })
  const [exporting, setExporting] = useState(false)

  /** a new filter starts again from the first page */
  const set = (patch: Record<string, string | null>) =>
    setParams(prev => {
      const next = new URLSearchParams(prev)
      for (const [key, value] of Object.entries(patch)) {
        if (value) next.set(key, value)
        else next.delete(key)
      }
      if (!('page' in patch)) next.delete('page')
      return next
    }, { replace: true })
  const exportExcel = async () => {
    setExporting(true)
    try { await download('/admin/export/orders', filters, 'buyurtmalar.xlsx') } catch (e) { showError(e) } finally { setExporting(false) }
  }

  return (
    <>
      <PageTitle title="Buyurtmalar">
        <Button kind="outline" loading={list.isFetching && !list.isPending} onClick={() => void list.refetch()}><RefreshCw className="size-4" />Yangilash</Button>
        {staff?.role === 'admin' && <Button kind="outline" loading={exporting} onClick={exportExcel}><FileDown className="size-4" />Excel</Button>}
      </PageTitle>
      <Card>
        <div className="no-scrollbar -mx-5 mb-4 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
          {[null, ...STATUSES].map(s => (
            <button key={s ?? 'all'} type="button" onClick={() => set({ status: s })}
              className={`h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium transition ${status === s ? 'border-brand bg-brand-soft text-brand' : 'border-line hover:bg-fill'}`}>
              {s ? STATUS[s].label : 'Hammasi'}
            </button>
          ))}
        </div>
        <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-[1fr_160px_160px]">
          <SearchInput className="col-span-2 sm:col-span-1" value={q} onChange={value => set({ q: value })} placeholder="#1001 yoki telefon raqam" />
          <input type="date" aria-label="Sanadan" value={from} onChange={e => set({ from: e.target.value })} className={inputClass} />
          <input type="date" aria-label="Sanagacha" value={to} onChange={e => set({ to: e.target.value })} className={inputClass} />
        </div>
        {list.isPending ? (
          <Loading />
        ) : !list.data?.items.length ? (
          <Empty icon={ClipboardList} text={list.isError ? 'Roʻyxatni olib boʻlmadi' : 'Buyurtma topilmadi'} />
        ) : (
          <div className={list.isPlaceholderData ? 'opacity-60' : ''}><OrdersTable orders={list.data.items} /></div>
        )}
        <Pagination page={page} total={list.data?.total ?? 0} onPage={p => set({ page: p ? String(p) : null })} />
      </Card>
    </>
  )
}
