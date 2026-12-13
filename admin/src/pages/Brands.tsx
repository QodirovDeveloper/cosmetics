import { Pencil, Plus, Tag, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { api } from '@shared/api'
import { BrandDialog, editBrand, newBrand, type BrandDraft } from '../components/CatalogDialogs'
import { Badge, Button, Card, Empty, Loading, PageTitle } from '../components/ui'
import { useAction, useBrands } from '../lib/client'

/** Brands: name (unique, case-insensitive), logo, on/off. A brand with products cannot be deleted. */
export default function Brands() {
  const { data: brands = [], isPending } = useBrands()
  const [draft, setDraft] = useState<BrandDraft | null>(null)
  const remove = useAction((id: number) => api(`/admin/brands/${id}`, { method: 'DELETE' }), ['brands'], 'Oʻchirildi')

  return (
    <>
      <PageTitle title="Brendlar"><Button onClick={() => setDraft(newBrand())}><Plus className="size-4" />Yangi brend</Button></PageTitle>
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
                <Button kind="ghost" small aria-label="Tahrirlash" onClick={() => setDraft(editBrand(b))}><Pencil className="size-4" /></Button>
                <Button kind="ghost" small aria-label="Oʻchirish" onClick={() => window.confirm(`«${b.name}» oʻchirilsinmi? Faqat mahsuloti yoʻq brend oʻchadi, logotipi ham oʻchadi.`) && remove.mutate(b.id)}><Trash2 className="size-4" /></Button>
              </div>
            ))}
          </div>
        )}
      </Card>
      <BrandDialog draft={draft} onChange={setDraft} />
    </>
  )
}
