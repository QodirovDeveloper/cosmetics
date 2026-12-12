import { FileDown, FileUp } from 'lucide-react'
import { useState } from 'react'
import { errorCode } from '@shared/api'
import { Button, Card, PageTitle } from '../components/ui'
import { queryClient } from '../lib/client'
import { download, upload } from '../lib/files'
import { showError, toast } from '../lib/toast'
import type { ImportResult } from '../types'

/** Excel (FRONTEND.md, task 14). Products: download, change «Narx», «Eski narx» or fill «Yangi qoldiq», upload.
 *  The upload is first only checked (dry_run) and shows what would change; nothing changes until it is confirmed,
 *  and one wrong row stops the whole file (the rows with errors are listed). */
export default function Excel() {
  const [busy, setBusy] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [check, setCheck] = useState<ImportResult | null>(null)
  const [errors, setErrors] = useState<string[]>([])

  const get = async (path: string, name: string) => {
    setBusy(path)
    try { await download(path, {}, name) } catch (e) { showError(e) } finally { setBusy(null) }
  }
  const send = async (dryRun: boolean) => {
    if (!file) return
    setBusy(dryRun ? 'check' : 'apply')
    setErrors([])
    try {
      const result = await upload<ImportResult>(`/admin/import/products?dry_run=${dryRun}`, file)
      if (dryRun) setCheck(result)
      else {
        toast(`Yangilandi: ${result.stock_changed} ta qoldiq, ${result.price_changed} ta narx`)
        setCheck(null)
        setFile(null)
        void queryClient.invalidateQueries({ queryKey: ['products'] })
      }
    } catch (e) {
      if (errorCode(e) === 'validation_error' && e instanceof Error) setErrors(e.message.split('\n'))
      else showError(e)
      setCheck(null)
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <PageTitle title="Excel" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Yuklab olish">
          <div className="flex flex-col gap-3">
            <Button kind="outline" className="justify-start" loading={busy === '/admin/export/products'} onClick={() => get('/admin/export/products', 'mahsulotlar.xlsx')}>
              <FileDown className="size-4" />Mahsulotlar (har rang — bitta qator)
            </Button>
            <Button kind="outline" className="justify-start" loading={busy === '/admin/export/orders'} onClick={() => get('/admin/export/orders', 'buyurtmalar.xlsx')}>
              <FileDown className="size-4" />Barcha buyurtmalar
            </Button>
            <p className="text-xs text-muted">Tanlangan buyurtmalar uchun «Buyurtmalar» sahifasidagi Excel tugmasidan foydalaning (filtrlar bilan).</p>
          </div>
        </Card>

        <Card title="Narx va qoldiqni yuklash">
          <div className="flex flex-col gap-4 text-sm">
            <ol className="list-decimal space-y-1 pl-5 text-muted">
              <li>Mahsulotlar faylini yuklab oling.</li>
              <li>«Narx», «Eski narx»ni oʻzgartiring yoki «Yangi qoldiq»ni toʻldiring (boʻsh — oʻzgarmaydi).</li>
              <li>Faylni tanlab, avval tekshiring, keyin tasdiqlang.</li>
            </ol>
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-line p-4 hover:bg-fill">
              <FileUp className="size-5 text-brand" />
              <span className="flex-1 truncate">{file ? file.name : '.xlsx faylni tanlang (≤ 5 MB)'}</span>
              <input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="hidden"
                onChange={e => { setFile(e.target.files?.[0] ?? null); setCheck(null); setErrors([]); e.target.value = '' }} />
            </label>
            {check && (
              <p className="rounded-2xl bg-brand-soft p-3">
                {check.rows} qator tekshirildi: <b>{check.stock_changed}</b> ta qoldiq va <b>{check.price_changed}</b> ta narx oʻzgaradi.
              </p>
            )}
            {errors.length > 0 && (
              <ul className="max-h-48 list-disc overflow-y-auto rounded-2xl bg-danger-soft p-3 pl-7 text-danger">
                {errors.map(line => <li key={line}>{line}</li>)}
              </ul>
            )}
            <div className="flex gap-2">
              <Button kind="outline" disabled={!file} loading={busy === 'check'} onClick={() => void send(true)}>Tekshirish</Button>
              <Button disabled={!check || (!check.stock_changed && !check.price_changed)} loading={busy === 'apply'} onClick={() => void send(false)}>Tasdiqlash</Button>
            </div>
          </div>
        </Card>
      </div>
    </>
  )
}
