import { FolderTree, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { api } from '@shared/api'
import { CategoryDialog, editCategory, newCategory, type CategoryDraft } from '../components/CatalogDialogs'
import { Badge, Button, Card, Empty, Loading, PageTitle } from '../components/ui'
import { categoryTree, useAction, useCategories } from '../lib/client'

/** The category tree (built from the flat list by parent_id). A category with products or subcategories cannot
 *  be deleted (409 not_empty) — switch it off instead; a switched-off category hides its products too. */
export default function Categories() {
  const { data: all = [], isPending } = useCategories()
  const [draft, setDraft] = useState<CategoryDraft | null>(null)
  const remove = useAction((id: number) => api(`/admin/categories/${id}`, { method: 'DELETE' }), ['categories'], 'Oʻchirildi')
  const tree = categoryTree(all)

  return (
    <>
      <PageTitle title="Kategoriyalar"><Button onClick={() => setDraft(newCategory())}><Plus className="size-4" />Yangi kategoriya</Button></PageTitle>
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
                <Button kind="ghost" small aria-label="Tahrirlash" onClick={() => setDraft(editCategory(c))}><Pencil className="size-4" /></Button>
                <Button kind="ghost" small aria-label="Oʻchirish" onClick={() => window.confirm(`«${c.name}» oʻchirilsinmi? Faqat boʻsh kategoriya oʻchadi: mahsuloti va ichki kategoriyasi boʻlmasa.`) && remove.mutate(c.id)}><Trash2 className="size-4" /></Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <CategoryDialog draft={draft} onChange={setDraft} />
    </>
  )
}
