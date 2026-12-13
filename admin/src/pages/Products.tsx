import { Package, Plus, Trash2 } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Badge, Button, Card, Empty, inputClass, Loading, PageTitle, Pagination, SearchInput, Table, TD } from '../components/ui'
import { categoryTree, useBrands, useCategories, usePage, useRemoveProduct } from '../lib/client'
import { sum } from '../lib/labels'
import type { AdminProductRow } from '../types'

/** All products, inactive ones too (FRONTEND.md, task 12); a row opens the editor. A product that was never ordered
 *  can be deleted; one with orders can only be switched off. */
export default function Products() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { data: categories = [] } = useCategories()
  const { data: brands = [] } = useBrands()
  const get = (key: string) => params.get(key) ?? ''
  const page = Number(get('page') || 0)
  const list = usePage<AdminProductRow>('products', '/admin/products', {
    q: get('q') || undefined,
    category_id: get('category') || undefined,
    brand_id: get('brand') || undefined,
    is_active: get('active') ? get('active') === '1' : undefined,
  }, page)
  const set = (key: string, value: string) => setParams(prev => { const n = new URLSearchParams(prev); if (value) n.set(key, value); else n.delete(key); if (key !== 'page') n.delete('page'); return n }, { replace: true })
  const categoryName = (id: number) => categories.find(c => c.id === id)?.name ?? '—'
  const remove = useRemoveProduct()

  return (
    <>
      <PageTitle title="Mahsulotlar">
        <Link to="/products/new" className="inline-flex h-10 items-center gap-2 rounded-full bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-strong"><Plus className="size-4" />Yangi mahsulot</Link>
      </PageTitle>
      <Card>
        <div className="mb-4 grid gap-2 md:grid-cols-[1fr_200px_180px_150px]">
          <SearchInput value={get('q')} onChange={value => set('q', value)} placeholder="Nomi yoki brendi" />
          <select aria-label="Kategoriya" value={get('category')} onChange={e => set('category', e.target.value)} className={inputClass}>
            <option value="">Barcha kategoriyalar</option>
            {categoryTree(categories).map(c => <option key={c.id} value={c.id}>{'— '.repeat(c.depth)}{c.name}</option>)}
          </select>
          <select aria-label="Brend" value={get('brand')} onChange={e => set('brand', e.target.value)} className={inputClass}>
            <option value="">Barcha brendlar</option>
            {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select aria-label="Holat" value={get('active')} onChange={e => set('active', e.target.value)} className={inputClass}>
            <option value="">Hammasi</option>
            <option value="1">Faol</option>
            <option value="0">Nofaol</option>
          </select>
        </div>
        {list.isPending ? <Loading /> : !list.data?.items.length ? <Empty icon={Package} text="Mahsulot topilmadi" /> : (
          <Table head={['', 'Mahsulot', 'Kategoriya', 'Narx', 'Holat', '']}>
            {list.data.items.map(p => (
              <tr key={p.id} onClick={() => navigate(`/products/${p.id}`)} className={`cursor-pointer ${p.is_active ? '' : 'opacity-60'}`}>
                <td className={`${TD} w-16`}>{p.image ? <img src={p.image} alt="" className="size-12 rounded-xl bg-fill object-contain" /> : <span className="block size-12 rounded-xl bg-fill" />}</td>
                <td className={TD}>
                  <p className="font-medium">{p.name}</p>
                  <p className="text-xs text-muted">{p.brand.name} · #{p.id}{p.variants_count > 1 ? ` · ${p.variants_count} rang` : ''}</p>
                </td>
                <td className={`${TD} text-muted`}>{categoryName(p.category_id)}</td>
                <td className={`${TD} whitespace-nowrap`}>
                  <p className="font-semibold">{sum(p.price)}</p>
                  {p.old_price && <p className="text-xs text-muted line-through">{sum(p.old_price)}</p>}
                </td>
                <td className={TD}>
                  <div className="flex flex-wrap gap-1">
                    {p.is_active ? <Badge tone="bg-ok-soft text-ok">Faol</Badge> : <Badge tone="bg-fill text-muted">Nofaol</Badge>}
                    {!p.in_stock && <Badge tone="bg-danger-soft text-danger">Tugagan</Badge>}
                  </div>
                </td>
                <td className={`${TD} w-12`} onClick={e => e.stopPropagation()}>
                  <Button kind="ghost" small aria-label="Oʻchirish" title="Oʻchirish" disabled={remove.isPending} onClick={() => remove.mutate({ id: p.id, name: p.name })}><Trash2 className="size-4" /></Button>
                </td>
              </tr>
            ))}
          </Table>
        )}
        <Pagination page={page} total={list.data?.total ?? 0} onPage={p => set('page', p ? String(p) : '')} />
      </Card>
    </>
  )
}
