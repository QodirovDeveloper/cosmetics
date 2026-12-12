import { ArrowLeft, Heart, House, Search, ShoppingCart, UserRound } from 'lucide-react'
import { NavLink } from 'react-router'
import { useCart } from '../api/shop'
import { useMe } from '../api/user'
import { t, type TKey } from '../i18n'
import { useGoBack } from './PageHeader'

const TABS: { to: string; icon: typeof House; label: TKey }[] = [
  { to: '/', icon: House, label: 'tabHome' },
  { to: '/catalog', icon: Search, label: 'tabCatalog' },
  { to: '/favorites', icon: Heart, label: 'tabFavorites' },
  { to: '/profile', icon: UserRound, label: 'tabProfile' },
]

/* The back button and the cart sit where the row's next slot would be: 40 px button + 16 px gap outside the 10 px
   padding, i.e. 46 px past the row; the frosted background grows 56 px towards them. */
const SIDE = 'absolute top-2 grid size-10 animate-fade place-items-center rounded-full bg-brand text-white'

/** The floating frosted bar: four sections that never move, a back button added at the left edge below the main
 *  pages and the cart at the right edge once it has items; only the background grows to take them in. */
export default function TabBar({ back }: { back: boolean }) {
  const goBack = useGoBack()
  const { data: me } = useMe()
  const { data: cart } = useCart(!!me?.is_registered)
  const inCart = cart?.items.reduce((n, line) => n + line.quantity, 0) ?? 0

  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-safe">
      <div className="pointer-events-auto relative mb-4">
        <div aria-hidden className={`absolute inset-y-0 rounded-[72px] bg-glass shadow-float backdrop-blur-md transition-[left,right] duration-200 ease-out ${back ? '-left-14' : 'left-0'} ${inCart > 0 ? '-right-14' : 'right-0'}`} />
        {back && (
          <button type="button" aria-label={t('back')} onClick={goBack} className={`${SIDE} left-[-46px]`}>
            <ArrowLeft className="size-5" />
          </button>
        )}
        <div className="relative flex items-center gap-4 px-2.5 py-2">
          {TABS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              aria-label={t(label)}
              className={({ isActive }) => `grid size-10 place-items-center rounded-full border transition ${isActive ? 'border-brand bg-brand-soft text-brand' : 'border-transparent'}`}
            >
              {({ isActive }) => <Icon className={`size-6 ${isActive && to !== '/catalog' ? 'fill-current' : ''}`} strokeWidth={1.6} />}
            </NavLink>
          ))}
        </div>
        {inCart > 0 && (
          <NavLink to="/cart" aria-label={t('tabCart')} className={`${SIDE} right-[-46px]`}>
            <ShoppingCart className="size-5" />
            <span className="absolute -top-1.5 -right-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-white px-1 text-[10px] font-bold text-brand shadow">
              {inCart > 99 ? '99+' : inCart}
            </span>
          </NavLink>
        )}
      </div>
    </nav>
  )
}
