import { useState } from 'react'
import { api } from '@shared/api'
import { useAction } from '../lib/client'
import { CANCEL_REASONS, PAYMENT, sum } from '../lib/labels'
import type { AdminOrder, StatusChange } from '../types'
import { areaClass, Button, Field, inputClass, Modal } from './ui'

type Dialog = 'send' | 'deliver' | 'cancel' | null

/** The status buttons (FRONTEND.md, task 10): new → confirmed → on the way → delivered; any active order can be
 *  cancelled with a reason. Delivery asks how it was paid (cash/card) and the sum taken (the total by default).
 *  The customer gets a bot message, and the order's message in the Telegram group is updated by the backend. */
export default function OrderActions({ order }: { order: AdminOrder }) {
  const [dialog, setDialog] = useState<Dialog>(null)
  const [courier, setCourier] = useState(order.courier_name ?? '')
  const [method, setMethod] = useState<'cash' | 'card'>('cash')
  const [paid, setPaid] = useState(String(order.total))
  const [reason, setReason] = useState('')
  const change = useAction(
    (body: StatusChange) => api<AdminOrder>(`/admin/orders/${order.id}/status`, { body }),
    ['orders', 'order', 'dashboard'],
    'Holat oʻzgardi',
  )
  const run = (body: StatusChange) => change.mutate(body, { onSuccess: () => setDialog(null) })

  if (order.status === 'delivered' || order.status === 'cancelled') {
    return (
      <p className="text-sm text-muted">
        {order.status === 'delivered'
          ? `Yakunlangan: ${order.payment_method ? PAYMENT[order.payment_method] : ''} ${order.paid_amount !== null ? sum(order.paid_amount) : ''}`
          : `Bekor qilingan${order.cancelled_by ? ` (${order.cancelled_by})` : ''}: ${order.cancel_reason ?? 'sabab koʻrsatilmagan'}`}
      </p>
    )
  }

  const next = {
    new: <Button loading={change.isPending} onClick={() => run({ status: 'confirmed' })}>Tasdiqlash</Button>,
    confirmed: <Button onClick={() => setDialog('send')}>Yoʻlga chiqdi</Button>,
    delivering: <Button onClick={() => setDialog('deliver')}>Yetkazildi</Button>,
  }[order.status]

  return (
    <div className="flex flex-wrap gap-2">
      {next}
      <Button kind="danger" onClick={() => setDialog('cancel')}>Bekor qilish</Button>

      <Modal open={dialog === 'send'} title="Yoʻlga chiqdi" onClose={() => setDialog(null)}
        footer={<Button loading={change.isPending} onClick={() => run({ status: 'delivering', courier_name: courier.trim() || null })}>Tasdiqlash</Button>}>
        <Field label="Kuryer (ixtiyoriy)"><input autoFocus value={courier} onChange={e => setCourier(e.target.value)} maxLength={100} className={inputClass} /></Field>
      </Modal>

      <Modal open={dialog === 'deliver'} title="Yetkazildi" onClose={() => setDialog(null)}
        footer={<Button loading={change.isPending} disabled={!Number(paid)} onClick={() => run({ status: 'delivered', payment_method: method, paid_amount: Number(paid) })}>Tasdiqlash</Button>}>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2">
            {(['cash', 'card'] as const).map(m => (
              <button key={m} type="button" aria-pressed={method === m} onClick={() => setMethod(m)}
                className={`h-12 rounded-2xl border text-sm font-semibold ${method === m ? 'border-brand bg-brand-soft text-brand' : 'border-line'}`}>{PAYMENT[m]}</button>
            ))}
          </div>
          <Field label="Olingan summa" hint={`Buyurtma jami: ${sum(order.total)}`}>
            <input inputMode="decimal" value={paid} onChange={e => setPaid(e.target.value.replace(/[^\d.]/g, ''))} className={inputClass} />
          </Field>
        </div>
      </Modal>

      <Modal open={dialog === 'cancel'} title="Buyurtmani bekor qilish" onClose={() => setDialog(null)}
        footer={<Button kind="danger" loading={change.isPending} disabled={!reason.trim()} onClick={() => run({ status: 'cancelled', reason: reason.trim() })}>Bekor qilish</Button>}>
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {CANCEL_REASONS.map(r => (
              <button key={r} type="button" onClick={() => setReason(r)} className={`rounded-full border px-3 py-1.5 text-xs font-medium ${reason === r ? 'border-brand bg-brand-soft text-brand' : 'border-line'}`}>{r}</button>
            ))}
          </div>
          <Field label="Sabab" hint="Mijozga bot orqali yuboriladi; ombordagi qoldiq qaytadi">
            <textarea autoFocus rows={3} value={reason} onChange={e => setReason(e.target.value)} maxLength={300} className={areaClass} />
          </Field>
        </div>
      </Modal>
    </div>
  )
}
