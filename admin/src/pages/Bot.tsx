import { useQuery } from '@tanstack/react-query'
import { Bot as BotIcon, Megaphone, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { api } from '@shared/api'
import { formatDate } from '@shared/format'
import ImageInput from '../components/ImageInput'
import { areaClass, Badge, Button, Card, Empty, Field, inputClass, Loading, PageTitle, Pagination } from '../components/ui'
import { useAction, usePage } from '../lib/client'
import { BROADCAST } from '../lib/labels'
import type { BotAdmin, Broadcast } from '../types'

/** The bot (FRONTEND.md, task 15): bot admins get the /admin menu in the bot (report, Excel files,
 *  announcements); announcements go to every customer who is not blocked, about 20 a second. */
export default function Bot() {
  return (
    <>
      <PageTitle title="Bot va eʼlonlar" />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <BotAdmins />
        <Broadcasts />
      </div>
    </>
  )
}

function BotAdmins() {
  const { data: list = [], isPending } = useQuery({ queryKey: ['bot-admins'], queryFn: () => api<BotAdmin[]>('/admin/bot-admins') })
  const [telegramId, setTelegramId] = useState('')
  const [name, setName] = useState('')
  const add = useAction(() => api('/admin/bot-admins', { body: { telegram_id: Number(telegramId), name: name.trim() } }), ['bot-admins'], 'Qoʻshildi')
  const remove = useAction((id: number) => api(`/admin/bot-admins/${id}`, { method: 'DELETE' }), ['bot-admins'], 'Olib tashlandi')

  return (
    <Card title="Bot adminlari">
      {isPending ? <Loading /> : !list.length ? <Empty icon={BotIcon} text="Hali yoʻq" /> : (
        <ul className="mb-4 divide-y divide-edge">
          {list.map(a => (
            <li key={a.id} className="flex items-center gap-3 py-2.5 text-sm">
              <div className="min-w-0 flex-1"><p className="font-medium">{a.name}</p><p className="text-xs text-muted">ID {a.telegram_id} · {formatDate(a.created_at, false)}</p></div>
              <Button kind="ghost" small aria-label="Olib tashlash" onClick={() => window.confirm(`${a.name} bot adminlaridan olib tashlansinmi?`) && remove.mutate(a.id)}><Trash2 className="size-4" /></Button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-col gap-3 border-t border-edge pt-4">
        <Field label="Telegram ID" hint="Odam botga /id yozsa, bot uning ID sini aytadi">
          <input inputMode="numeric" value={telegramId} onChange={e => setTelegramId(e.target.value.replace(/\D/g, ''))} className={inputClass} />
        </Field>
        <Field label="Ism"><input value={name} maxLength={100} onChange={e => setName(e.target.value)} className={inputClass} /></Field>
        <Button className="self-start" loading={add.isPending} disabled={!telegramId || !name.trim()} onClick={() => add.mutate(undefined, { onSuccess: () => { setTelegramId(''); setName('') } })}>Qoʻshish</Button>
      </div>
    </Card>
  )
}

function Broadcasts() {
  const [page, setPage] = useState(0)
  const list = usePage<Broadcast>('broadcasts', '/admin/broadcasts', {}, page, {
    /* the progress moves while one is waiting or being sent */
    refetchInterval: data => (data?.items.some(x => x.status === 'pending' || x.status === 'sending') ? 5000 : false),
  })
  const [text, setText] = useState('')
  const [image, setImage] = useState<{ id: number; url: string } | null>(null)
  const limit = image ? 1024 : 4096
  const send = useAction(() => api('/admin/broadcasts', { body: { text: text.trim(), image_id: image?.id ?? null } }), ['broadcasts'], 'Eʼlon navbatga qoʻyildi')
  const cancel = useAction((id: number) => api(`/admin/broadcasts/${id}/cancel`, { body: {} }), ['broadcasts'], 'Toʻxtatildi')

  return (
    <Card title="Eʼlonlar">
      <div className="mb-5 flex flex-col gap-3">
        <Field label="Matn" hint={`${text.length} / ${limit}${image ? ' (rasm bilan)' : ''}`}>
          <textarea rows={5} value={text} onChange={e => setText(e.target.value.slice(0, 4096))} className={areaClass} />
        </Field>
        <Field label="Rasm (ixtiyoriy)"><ImageInput url={image?.url ?? null} onChange={setImage} /></Field>
        <Button className="self-start" loading={send.isPending} disabled={!text.trim() || text.length > limit}
          onClick={() => window.confirm('Eʼlon barcha mijozlarga yuborilsinmi?') && send.mutate(undefined, { onSuccess: () => { setText(''); setImage(null) } })}>
          <Megaphone className="size-4" />Yuborish
        </Button>
      </div>
      {list.isPending ? <Loading /> : !list.data?.items.length ? <Empty icon={Megaphone} text="Hali eʼlon yuborilmagan" /> : (
        <ul className="flex flex-col divide-y divide-edge border-t border-edge">
          {list.data.items.map(b => (
            <li key={b.id} className="flex gap-3 py-3 text-sm">
              {b.image && <img src={b.image} alt="" className="size-14 shrink-0 rounded-xl object-cover" />}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={BROADCAST[b.status].tone}>{BROADCAST[b.status].label}</Badge>
                  {b.from_bot && <Badge tone="bg-fill text-muted">Botdan</Badge>}
                  <span className="text-xs text-muted">{formatDate(b.created_at)}</span>
                </div>
                {b.text && <p className="mt-1 line-clamp-2 whitespace-pre-line">{b.text}</p>}
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-fill"><div className="h-full rounded-full bg-brand" style={{ width: `${b.total ? ((b.sent + b.failed) * 100) / b.total : 0}%` }} /></div>
                <p className="mt-1 text-xs text-muted">Yuborildi {b.sent} / {b.total}{b.failed ? ` · yetmadi ${b.failed}` : ''}</p>
              </div>
              {(b.status === 'pending' || b.status === 'sending') && (
                <Button kind="danger" small loading={cancel.isPending} onClick={() => window.confirm('Eʼlon toʻxtatilsinmi?') && cancel.mutate(b.id)}>Toʻxtatish</Button>
              )}
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} total={list.data?.total ?? 0} onPage={setPage} />
    </Card>
  )
}
