import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { api } from '@shared/api'
import { tashkentDay } from '@shared/format'
import SalesChart from '../components/SalesChart'
import { Card, inputClass, Loading, PageTitle, Pagination, Table, TD } from '../components/ui'
import { usePage } from '../lib/client'
import { STATUS, STATUSES, sum } from '../lib/labels'
import type { ProductSales, SalesReport, SearchReport, StockRow } from '../types'

const PRESETS = [7, 30, 90]

/** Reports (FRONTEND.md, task 14). The date range sits in one row above everything it scopes: sales and the
 *  daily chart, the best sellers. Low stock and searches have their own small settings. Revenue counts delivered
 *  orders (paid sums); the order counts are orders created in the range, by their current status. */
export default function Reports() {
  const [range, setRange] = useState({ from: tashkentDay(-29), to: tashkentDay() })
  const [maxStock, setMaxStock] = useState(3)
  const [stockPage, setStockPage] = useState(0)
  const [searchDays, setSearchDays] = useState(7)
  const sales = useQuery({ queryKey: ['reports', 'sales', range], queryFn: () => api<SalesReport>('/admin/reports/sales', { query: range }) })
  const top = useQuery({ queryKey: ['reports', 'products', range], queryFn: () => api<ProductSales[]>('/admin/reports/products', { query: { ...range, limit: 10 } }) })
  const stock = usePage<StockRow>('reports-stock', '/admin/reports/stock', { max_stock: maxStock }, stockPage)
  const searches = useQuery({ queryKey: ['reports', 'searches', searchDays], queryFn: () => api<SearchReport>('/admin/reports/searches', { query: { days: searchDays, limit: 20 } }) })
  const preset = PRESETS.find(n => range.from === tashkentDay(1 - n) && range.to === tashkentDay())
  const s = sales.data

  return (
    <>
      <PageTitle title="Hisobotlar" />
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {PRESETS.map(n => (
          <button key={n} type="button" onClick={() => setRange({ from: tashkentDay(1 - n), to: tashkentDay() })}
            className={`h-10 rounded-full border px-4 text-sm font-medium ${preset === n ? 'border-brand bg-brand-soft text-brand' : 'border-line bg-elevated'}`}>Oxirgi {n} kun</button>
        ))}
        <input type="date" aria-label="Sanadan" value={range.from} max={range.to} onChange={e => e.target.value && setRange({ ...range, from: e.target.value })} className={`${inputClass} w-40!`} />
        <input type="date" aria-label="Sanagacha" value={range.to} min={range.from} onChange={e => e.target.value && setRange({ ...range, to: e.target.value })} className={`${inputClass} w-40!`} />
      </div>

      {!s ? <Loading /> : (
        <div className={sales.isFetching ? 'opacity-60 transition' : 'transition'}>
          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ['Tushum', sum(s.revenue)], ['Yetkazilgan buyurtma', String(s.delivered)], ['Oʻrtacha chek', sum(s.average_check)], ['Sotilgan dona', String(s.items_sold)],
              ['Naqd', sum(s.cash)], ['Karta', sum(s.card)], ['Yaratilgan buyurtma', String(s.orders.total)], ['Bekor qilingan', String(s.orders.cancelled)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-3xl border border-edge bg-elevated p-4">
                <p className="text-sm text-muted">{label}</p>
                <p className="mt-1 text-xl font-semibold">{value}</p>
              </div>
            ))}
          </div>
          <Card title="Kunlik tushum" className="mb-6"
            actions={<span className="text-xs text-muted">{STATUSES.map(st => `${STATUS[st].label}: ${s.orders[st]}`).join(' · ')}</span>}>
            <SalesChart days={s.days} />
          </Card>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Eng koʻp sotilganlar">
          {!top.data ? <Loading /> : !top.data.length ? <p className="text-sm text-muted">Bu oraliqda yetkazilgan buyurtma yoʻq</p> : (
            <Table wide={false} head={['Mahsulot', 'Dona', 'Summa']}>
              {top.data.map(p => (
                <tr key={p.product_id}>
                  <td className={TD}><Link to={`/products/${p.product_id}`} className="font-medium hover:text-brand">{p.name}</Link><p className="text-xs text-muted">{p.orders} ta buyurtma</p></td>
                  <td className={TD}>{p.quantity}</td>
                  <td className={`${TD} whitespace-nowrap`}>{sum(p.revenue)}</td>
                </tr>
              ))}
            </Table>
          )}
        </Card>

        <Card title="Tugayotgan qoldiq" actions={
          <label className="flex items-center gap-2 text-sm text-muted">qoldiq ≤
            <input inputMode="numeric" value={maxStock} onChange={e => { setMaxStock(Number(e.target.value.replace(/\D/g, '')) || 0); setStockPage(0) }} className={`${inputClass} h-8 w-16!`} />
          </label>}>
          {!stock.data ? <Loading /> : !stock.data.items.length ? <p className="text-sm text-muted">Hammasi yetarli</p> : (
            <Table wide={false} head={['Mahsulot', 'Rang', 'Qoldiq']}>
              {stock.data.items.map(r => (
                <tr key={r.variant_id}>
                  <td className={TD}><Link to={`/products/${r.product_id}`} className="font-medium hover:text-brand">{r.name}</Link></td>
                  <td className={`${TD} text-muted`}>{r.color ?? '—'}</td>
                  <td className={`${TD} font-semibold ${r.stock === 0 ? 'text-danger' : ''}`}>{r.stock}</td>
                </tr>
              ))}
            </Table>
          )}
          <Pagination page={stockPage} total={stock.data?.total ?? 0} onPage={setStockPage} />
        </Card>
      </div>

      <Card title="Mijozlar nimani qidirdi" className="mt-6" actions={
        <select aria-label="Davr" value={searchDays} onChange={e => setSearchDays(Number(e.target.value))} className={`${inputClass} h-8 w-36!`}>
          {[1, 7, 30].map(n => <option key={n} value={n}>{n === 1 ? 'Bugun' : `Oxirgi ${n} kun`}</option>)}
        </select>}>
        {!searches.data ? <Loading /> : (
          <div className="grid gap-6 md:grid-cols-2">
            <SearchList title="Eng koʻp qidirilgan" rows={searches.data.top} />
            <SearchList title="Topilmagan — olib kelish kerakmi?" rows={searches.data.not_found} />
          </div>
        )}
      </Card>
    </>
  )
}

function SearchList({ title, rows }: { title: string; rows: { query: string; count: number }[] }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      {!rows.length ? <p className="text-sm text-muted">Hozircha yoʻq</p> : (
        <ol className="flex flex-col divide-y divide-edge text-sm">
          {rows.map(r => <li key={r.query} className="flex justify-between gap-3 py-1.5"><span className="truncate">{r.query}</span><span className="text-muted tabular-nums">{r.count}</span></li>)}
        </ol>
      )}
    </div>
  )
}
