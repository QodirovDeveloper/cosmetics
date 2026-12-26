import { useQuery } from '@tanstack/react-query'
import {
  Bot, ChartColumn, CircleAlert, CircleCheck, ClipboardList, FileSpreadsheet, FolderTree, History, Image, KeyRound,
  LayoutDashboard, LayoutGrid, LogOut, Menu, MessageSquareText, Package, Tag, UserCog, Users, X, type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Navigate, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { api } from '@shared/api'
import { Logo } from '@shared/Logo'
import { MadeBy } from '@shared/MadeBy'
import { logout, useStaff } from '../lib/auth'
import { ROLE } from '../lib/labels'
import { toasts } from '../lib/toast'
import type { Dashboard } from '../types'
import PasswordDialog from './PasswordDialog'

interface Item { to: string; icon: LucideIcon; label: string; admin?: boolean }
/* The operator sees the first group only; the API refuses the rest anyway (403). */
const NAV: { title: string; items: Item[] }[] = [
  { title: 'Asosiy', items: [
    { to: '/', icon: LayoutDashboard, label: 'Bosh sahifa' },
    { to: '/orders', icon: ClipboardList, label: 'Buyurtmalar' },
    { to: '/users', icon: Users, label: 'Mijozlar' },
    { to: '/reviews', icon: MessageSquareText, label: 'Sharhlar' },
  ] },
  { title: 'Katalog', items: [
    { to: '/products', icon: Package, label: 'Mahsulotlar', admin: true },
    { to: '/categories', icon: FolderTree, label: 'Kategoriyalar', admin: true },
    { to: '/brands', icon: Tag, label: 'Brendlar', admin: true },
  ] },
  { title: 'Vitrina', items: [
    { to: '/collections', icon: LayoutGrid, label: 'Toʻplamlar', admin: true },
    { to: '/banners', icon: Image, label: 'Bannerlar', admin: true },
  ] },
  { title: 'Tahlil', items: [
    { to: '/reports', icon: ChartColumn, label: 'Hisobotlar', admin: true },
    { to: '/excel', icon: FileSpreadsheet, label: 'Excel', admin: true },
    { to: '/audit', icon: History, label: 'Audit', admin: true },
  ] },
  { title: 'Sozlamalar', items: [
    { to: '/staff', icon: UserCog, label: 'Xodimlar', admin: true },
    { to: '/bot', icon: Bot, label: 'Bot va eʼlonlar', admin: true },
  ] },
]

/** Signed-in pages: the side menu (a drawer on a phone), the page, messages. The count of new orders on the menu
 *  refreshes every 30 s — they also arrive in the operators' Telegram group. */
export default function Layout() {
  const staff = useStaff()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState(false)
  const dashboard = useQuery({ queryKey: ['dashboard'], queryFn: () => api<Dashboard>('/admin/dashboard'), refetchInterval: 30_000, enabled: !!staff })
  if (!staff) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  const admin = staff.role === 'admin'

  const menu = (
    <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
      {NAV.map(group => {
        const items = group.items.filter(i => admin || !i.admin)
        if (!items.length) return null
        return (
          <div key={group.title}>
            <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-muted uppercase">{group.title}</p>
            {items.map(({ to, icon: Icon, label }) => (
              <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}
                className={({ isActive }) => `flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${isActive ? 'bg-brand-soft text-brand' : 'hover:bg-fill'}`}>
                <Icon className="size-[18px]" />
                <span className="flex-1">{label}</span>
                {to === '/orders' && !!dashboard.data?.new_orders && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white">{dashboard.data.new_orders}</span>
                )}
              </NavLink>
            ))}
          </div>
        )
      })}
    </nav>
  )
  const account = (
    <div className="border-t border-edge p-3">
      <div className="px-3 pb-2">
        <p className="truncate text-sm font-semibold">{staff.full_name}</p>
        <p className="text-xs text-muted">{ROLE[staff.role]} · {staff.username}</p>
      </div>
      <SideButton icon={KeyRound} label="Parolni almashtirish" onClick={() => setPassword(true)} />
      <SideButton icon={LogOut} label="Chiqish" onClick={logout} />
      <MadeBy className="pt-1 text-[11px]" />
    </div>
  )

  return (
    <div className="min-h-dvh bg-[#f7f6f7] lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-edge bg-elevated lg:flex">
        <div className="px-6 pt-6 pb-2"><Logo /></div>
        {menu}
        {account}
      </aside>

      <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-edge bg-elevated/95 px-4 backdrop-blur lg:hidden">
        <button type="button" aria-label="Menyu" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-full hover:bg-fill"><Menu className="size-5" /></button>
        <Logo />
      </header>
      {open && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="flex w-72 flex-col bg-elevated shadow-float">
            <div className="flex items-center justify-between px-5 pt-5"><Logo /><button type="button" aria-label="Yopish" onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-full border border-line"><X className="size-4" /></button></div>
            {menu}
            {account}
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setOpen(false)} />
        </div>
      )}

      <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8"><Outlet /></main>
      <PasswordDialog open={password} onClose={() => setPassword(false)} />
      <Toaster />
      <ScrollRestoration />
    </div>
  )
}

function SideButton({ icon: Icon, label, onClick }: { icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted hover:bg-fill hover:text-ink">
      <Icon className="size-[18px]" />
      {label}
    </button>
  )
}

export function Toaster() {
  const toast = toasts.use()
  if (!toast) return null
  const Icon = toast.kind === 'ok' ? CircleCheck : CircleAlert
  return (
    <div key={toast.id} role="status" className="fixed right-4 bottom-4 z-[80] flex max-w-sm animate-fade items-start gap-2.5 rounded-2xl bg-ink px-4 py-3 text-sm font-medium whitespace-pre-line text-bg shadow-float">
      <Icon className={`size-5 shrink-0 ${toast.kind === 'ok' ? 'text-ok' : 'text-danger'}`} />
      {toast.text}
    </div>
  )
}
