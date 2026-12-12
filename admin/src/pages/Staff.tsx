import { useQuery } from '@tanstack/react-query'
import { Pencil, Plus, UserCog } from 'lucide-react'
import { useState } from 'react'
import { api } from '@shared/api'
import { formatDate } from '@shared/format'
import { Badge, Button, Card, Empty, Field, inputClass, Loading, Modal, PageTitle, Table, TD, Toggle } from '../components/ui'
import { useStaff } from '../lib/auth'
import { useAction } from '../lib/client'
import { ROLE } from '../lib/labels'
import type { Role, Staff as StaffMember } from '../types'

type Draft = { id?: number; username: string; full_name: string; role: Role; is_active: boolean; password: string }

/** Staff accounts: admin (everything) or operator (orders, customers, reviews). Accounts are switched off, not
 *  deleted; an admin cannot switch off or demote themselves (409 self_action). */
export default function Staff() {
  const me = useStaff()
  const { data: list = [], isPending } = useQuery({ queryKey: ['staff'], queryFn: () => api<StaffMember[]>('/admin/staff') })
  const [draft, setDraft] = useState<Draft | null>(null)
  const save = useAction((d: Draft) => d.id
    ? api(`/admin/staff/${d.id}`, { method: 'PATCH', body: { full_name: d.full_name.trim(), role: d.role, is_active: d.is_active, ...(d.password ? { password: d.password } : {}) } })
    : api('/admin/staff', { body: { username: d.username.trim(), full_name: d.full_name.trim(), role: d.role, password: d.password } }), ['staff'], 'Saqlandi')
  const ready = !!draft && !!draft.full_name.trim() && (draft.id ? !draft.password || draft.password.length >= 8 : !!draft.username.trim() && draft.password.length >= 8)

  return (
    <>
      <PageTitle title="Xodimlar">
        <Button onClick={() => setDraft({ username: '', full_name: '', role: 'operator', is_active: true, password: '' })}><Plus className="size-4" />Yangi xodim</Button>
      </PageTitle>
      <Card>
        {isPending ? <Loading /> : !list.length ? <Empty icon={UserCog} text="Xodim yoʻq" /> : (
          <Table head={['Xodim', 'Rol', 'Holat', 'Qoʻshilgan', '']}>
            {list.map(s => (
              <tr key={s.id} className={s.is_active ? '' : 'opacity-60'}>
                <td className={TD}><p className="font-medium">{s.full_name}{s.id === me?.id && <span className="text-muted"> (siz)</span>}</p><p className="text-xs text-muted">{s.username}</p></td>
                <td className={TD}><Badge tone={s.role === 'admin' ? 'bg-brand-soft text-brand' : 'bg-fill'}>{ROLE[s.role]}</Badge></td>
                <td className={TD}>{s.is_active ? <Badge tone="bg-ok-soft text-ok">Faol</Badge> : <Badge tone="bg-fill text-muted">Oʻchirilgan</Badge>}</td>
                <td className={`${TD} text-muted`}>{formatDate(s.created_at, false)}</td>
                <td className={TD}><Button kind="ghost" small aria-label="Tahrirlash" onClick={() => setDraft({ ...s, password: '' })}><Pencil className="size-4" /></Button></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={!!draft} title={draft?.id ? 'Xodimni tahrirlash' : 'Yangi xodim'} onClose={() => setDraft(null)}
        footer={<Button loading={save.isPending} disabled={!ready} onClick={() => draft && save.mutate(draft, { onSuccess: () => setDraft(null) })}>Saqlash</Button>}>
        {draft && (
          <div className="flex flex-col gap-4">
            {!draft.id && <Field label="Login"><input autoComplete="off" value={draft.username} maxLength={32} onChange={e => setDraft({ ...draft, username: e.target.value })} className={inputClass} /></Field>}
            <Field label="Ism va familiya"><input value={draft.full_name} maxLength={100} onChange={e => setDraft({ ...draft, full_name: e.target.value })} className={inputClass} /></Field>
            <Field label="Rol">
              <select value={draft.role} onChange={e => setDraft({ ...draft, role: e.target.value as Role })} className={inputClass}>
                <option value="operator">Operator — buyurtmalar, mijozlar, sharhlar</option>
                <option value="admin">Admin — hammasi</option>
              </select>
            </Field>
            <Field label={draft.id ? 'Yangi parol (almashtirish uchun)' : 'Parol'} hint="Kamida 8 belgi">
              <input type="password" autoComplete="new-password" value={draft.password} maxLength={128} onChange={e => setDraft({ ...draft, password: e.target.value })} className={inputClass} />
            </Field>
            {draft.id && <Toggle label={draft.is_active ? 'Faol' : 'Oʻchirilgan — kira olmaydi'} on={draft.is_active} onChange={on => setDraft({ ...draft, is_active: on })} />}
          </div>
        )}
      </Modal>
    </>
  )
}
