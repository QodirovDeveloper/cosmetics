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
   padding, i.e. 46 px past the row, and the frosted background grows 56 px towards them. The whole bar glides half of
   that (28 px) the other way at the same time, so it stays centred — slowly and smoothly, everything together. */
const MOTION = 'transition-all duration-500 ease-in-out motion-reduce:transition-none'
const SIDE = `absolute top-2 grid size-10 place-items-center rounded-full bg-brand text-white ${MOTION}`
const HIDDEN = 'pointer-events-none scale-50 opacity-0'

/** The floating frosted bar: four sections, a back button at the left edge below the main pages and the cart at
 *  the right edge once it has items. Both fade in and out in place while the bar slides back to the centre. */
export default function TabBar({ back }: { back: boolean }) {
  const goBack = useGoBack()
  const { data: me } = useMe()
  const { data: cart } = useCart(!!me?.is_registered)
  const inCart = cart?.items.reduce((n, line) => n + line.quantity, 0) ?? 0
  const cartShown = inCart > 0
  const shift = back === cartShown ? '' : back ? 'translate-x-7' : '-translate-x-7'

  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-safe">
      <div className={`pointer-events-auto relative mb-4 ${MOTION} ${shift}`}>
        <div aria-hidden className={`absolute inset-y-0 rounded-[72px] bg-glass shadow-float backdrop-blur-md ${MOTION} ${back ? '-left-14' : 'left-0'} ${cartShown ? '-right-14' : 'right-0'}`} />
        <button type="button" aria-label={t('back')} aria-hidden={!back} tabIndex={back ? 0 : -1} onClick={goBack} className={`${SIDE} left-[-46px] ${back ? '' : HIDDEN}`}>
          <ArrowLeft className="size-5" />
        </button>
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
        <NavLink to="/cart" aria-label={t('tabCart')} aria-hidden={!cartShown} tabIndex={cartShown ? 0 : -1} className={`${SIDE} right-[-46px] ${cartShown ? '' : HIDDEN}`}>
          <ShoppingCart className="size-5" />
          {cartShown && (
            <span className="absolute -top-1.5 -right-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-white px-1 text-[10px] font-bold text-brand shadow">
              {inCart > 99 ? '99+' : inCart}
            </span>
          )}
        </NavLink>
      </div>
    </nav>
  )
}
