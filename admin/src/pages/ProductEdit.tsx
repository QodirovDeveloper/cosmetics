import { useQuery } from '@tanstack/react-query'
import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { api } from '@shared/api'
import type { Media } from '@shared/types'
import { BrandDialog, CategoryDialog, newBrand, newCategory, type BrandDraft, type CategoryDraft } from '../components/CatalogDialogs'
import { DraftMedia, GalleryEditor } from '../components/GalleryEditor'
import { areaClass, Button, Card, Field, inputClass, Loading, PageTitle, Toggle } from '../components/ui'
import { DraftVariants, emptyVariant, toVariantInput, VariantsEditor, type DraftVariant } from '../components/VariantsEditor'
import { categoryTree, useAction, useBrands, useCategories, useRemoveProduct } from '../lib/client'
import type { AdminProduct, ProductInput } from '../types'

/** /products/new and /products/:id. A new product needs at least one colour row and one picture or video; after
 *  saving, the editor opens it to bind pictures to colours and order the gallery. */
export default function ProductEdit() {
  const param = useParams().id
  const id = param ? Number(param) : null
  const query = useQuery({
    queryKey: ['product', id],
    queryFn: () => api<AdminProduct>(`/admin/products/${id}`),
    enabled: id !== null,
    /* while a video is being turned into HLS, ask again every 5 s */
    refetchInterval: q => (q.state.data?.media.some(m => m.status === 'pending' || m.status === 'processing') ? 5000 : false),
  })
  if (id !== null && query.isPending) return <Loading />
  if (id !== null && !query.data) return <PageTitle title="Mahsulot topilmadi" />
  return <ProductForm key={id ?? 'new'} product={query.data ?? null} />
}

const number = (text: string) => Number(text.replace(/\s/g, '').replace(',', '.'))

function ProductForm({ product }: { product: AdminProduct | null }) {
  const navigate = useNavigate()
  const { data: categories = [] } = useCategories()
  const { data: brands = [] } = useBrands()
  const [name, setName] = useState(product?.name ?? '')
  const [description, setDescription] = useState(product?.description ?? '')
  const [categoryId, setCategoryId] = useState(product?.category_id ? String(product.category_id) : '')
  const [brandId, setBrandId] = useState(product?.brand_id ? String(product.brand_id) : '')
  /* "+" next to a select: a new category or brand, picked for this product once saved */
  const [categoryDraft, setCategoryDraft] = useState<CategoryDraft | null>(null)
  const [brandDraft, setBrandDraft] = useState<BrandDraft | null>(null)
  const [price, setPrice] = useState(product ? String(product.price) : '')
  const [oldPrice, setOldPrice] = useState(product?.old_price ? String(product.old_price) : '')
  const [active, setActive] = useState(product?.is_active ?? true)
  const [variants, setVariants] = useState<DraftVariant[]>([emptyVariant()])
  const [media, setMedia] = useState<Media[]>([])

  const body: ProductInput = {
    name: name.trim(), description: description.trim(), category_id: Number(categoryId), brand_id: Number(brandId),
    price: number(price), old_price: oldPrice ? number(oldPrice) : null, is_active: active,
  }
  const problem =
    !body.name ? 'Nomini kiriting' :
    !body.category_id || !body.brand_id ? 'Kategoriya va brendni tanlang' :
    !(body.price > 0) ? 'Narxni kiriting' :
    !product && variants.some(v => v.stock === '') ? 'Mahsulot sonini kiriting (masalan, 200)' :
    body.old_price !== null && !(body.old_price > body.price) ? 'Eski narx joriy narxdan katta boʻlsin (chegirma uchun)' :
    !product && !media.length ? 'Kamida bitta rasm yoki video yuklang' :
    !product && variants.length > 1 && variants.some(v => !v.color.trim()) ? 'Bir nechta qator boʻlsa, har biriga rang nomini yozing (ortiqcha qatorni oʻchiring)' : ''

  const create = useAction(
    () => api<AdminProduct>('/admin/products', { body: { ...body, variants: variants.map(toVariantInput), media_ids: media.map(m => m.id) } }),
    ['products'], 'Mahsulot yaratildi',
  )
  const update = useAction(() => api<AdminProduct>(`/admin/products/${product?.id}`, { method: 'PATCH', body }), ['product', 'products'], 'Saqlandi')
  const remove = useRemoveProduct()
  const save = () => (product ? update.mutate(undefined) : create.mutate(undefined, { onSuccess: p => navigate(`/products/${p.id}`, { replace: true }) }))
  const discount = body.old_price && body.old_price > body.price ? Math.floor(((body.old_price - body.price) * 100) / body.old_price) : 0

  return (
    <>
      <PageTitle title={product ? product.name : 'Yangi mahsulot'}>
        {product && (
          <Button kind="danger" loading={remove.isPending} onClick={() => remove.mutate({ id: product.id, name: product.name }, { onSuccess: r => r === 'deleted' && navigate('/products', { replace: true }) })}>
            <Trash2 className="size-4" />Oʻchirish
          </Button>
        )}
        <Button kind="outline" onClick={() => navigate('/products')}>Roʻyxatga</Button>
        <Button loading={create.isPending || update.isPending} disabled={!!problem} title={problem} onClick={save}>Saqlash</Button>
      </PageTitle>
      {problem && <p className="mb-4 text-sm text-muted">{problem}</p>}
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-6">
          <Card title="Asosiy">
            <div className="flex flex-col gap-4">
              <Field label="Nomi" hint="Brend va hajmi bilan: COSRX Snail 96 Mucin Essence, 100 ml">
                <input value={name} onChange={e => setName(e.target.value)} maxLength={250} className={inputClass} />
              </Field>
              <Field label="Tavsif (ixtiyoriy)"><textarea rows={6} value={description} onChange={e => setDescription(e.target.value)} maxLength={10000} className={areaClass} /></Field>
            </div>
          </Card>
          <Card title="Soni va ranglar">
            {product ? <VariantsEditor product={product} /> : <DraftVariants value={variants} onChange={setVariants} />}
          </Card>
          <Card title="Rasm va video" actions={<span className="text-xs text-muted">Rasm ≤ 15 MB · video ≤ 500 MB, ≤ 10 daqiqa, 3 tagacha</span>}>
            {product ? <GalleryEditor product={product} /> : <DraftMedia value={media} onChange={setMedia} />}
          </Card>
        </div>
        <div className="flex flex-col gap-6">
          <Card title="Narx">
            <div className="flex flex-col gap-4">
              <Field label="Narx, soʻm"><input inputMode="decimal" value={price} onChange={e => setPrice(e.target.value)} className={inputClass} /></Field>
              <Field label="Eski narx (chegirma boʻlsa)" hint={discount ? `Chegirma: ${discount}%` : 'Boʻsh — chegirmasiz'}>
                <input inputMode="decimal" value={oldPrice} onChange={e => setOldPrice(e.target.value)} className={inputClass} />
              </Field>
            </div>
          </Card>
          <Card title="Turkum">
            <div className="flex flex-col gap-4">
              <Field label="Kategoriya">
                <div className="flex gap-2">
                  <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className={`${inputClass} min-w-0 flex-1`}>
                    <option value="">Tanlang</option>
                    {categoryTree(categories).map(c => <option key={c.id} value={c.id}>{'— '.repeat(c.depth)}{c.name}{c.is_active ? '' : ' (nofaol)'}</option>)}
                  </select>
                  <Button kind="outline" aria-label="Yangi kategoriya" title="Yangi kategoriya" className="w-10 px-0" onClick={() => setCategoryDraft(newCategory())}><Plus className="size-4" /></Button>
                </div>
              </Field>
              <Field label="Brend">
                <div className="flex gap-2">
                  <select value={brandId} onChange={e => setBrandId(e.target.value)} className={`${inputClass} min-w-0 flex-1`}>
                    <option value="">Tanlang</option>
                    {brands.map(b => <option key={b.id} value={b.id}>{b.name}{b.is_active ? '' : ' (nofaol)'}</option>)}
                  </select>
                  <Button kind="outline" aria-label="Yangi brend" title="Yangi brend" className="w-10 px-0" onClick={() => setBrandDraft(newBrand())}><Plus className="size-4" /></Button>
                </div>
              </Field>
            </div>
          </Card>
          <Card title="Holat">
            <Toggle label={active ? 'Faol — mijozlarga koʻrinadi' : 'Nofaol — yashirilgan'} on={active} onChange={setActive} />
          </Card>
        </div>
      </div>
      <CategoryDialog draft={categoryDraft} onChange={setCategoryDraft} onSaved={c => setCategoryId(String(c.id))} />
      <BrandDialog draft={brandDraft} onChange={setBrandDraft} onSaved={b => setBrandId(String(b.id))} />
    </>
  )
}
