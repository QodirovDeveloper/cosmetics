import { ShoppingCart } from 'lucide-react'
import { Link } from 'react-router'
import type { Variant } from '@shared/types'
import { useCart, useSetQty } from '../api/shop'
import { useMe } from '../api/user'
import { money, t } from '../i18n'
import { haptic } from '../lib/telegram'
import BottomBar from './BottomBar'
import { Button, Stepper } from './ui'

/** The product page's bottom bar, as mcosmetic.uz's: back, then "Savatga" for the chosen colour; once in the cart
 *  a rose −/+ pill with the line's sum and a round cart button. */
export default function BuyBar({ variant }: { variant: Variant | undefined }) {
  const { data: me } = useMe()
  const { data: cart } = useCart(!!me?.is_registered)
  const setQty = useSetQty()
  const line = variant && cart?.items.find(i => i.variant_id === variant.id)
  const inCart = cart?.items.reduce((n, i) => n + i.quantity, 0) ?? 0
  const change = (quantity: number) => variant && setQty.mutate({ variantId: variant.id, quantity }, { onSuccess: () => haptic('tap') })

  return (
    <BottomBar>
      {!variant || variant.stock <= 0 ? (
        <Button size="lg" disabled className="flex-1">{t('soldOut')}</Button>
      ) : line ? (
        <>
          <Stepper
            tone="brand"
            className="min-w-0 flex-1"
            value={line.quantity}
            max={Math.min(99, line.available_qty)}
            busy={setQty.isPending}
            caption={money(line.price * line.quantity)}
            onChange={change}
          />
          <Link to="/cart" aria-label={t('tabCart')} className="relative grid size-14 shrink-0 place-items-center rounded-full bg-brand text-white shadow-float">
            <ShoppingCart className="size-6" />
            <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[11px] font-bold text-brand shadow">{inCart}</span>
          </Link>
        </>
      ) : (
        <Button size="lg" className="flex-1" loading={setQty.isPending} onClick={() => change(1)}>
          {t('addToCart')}
        </Button>
      )}
    </BottomBar>
  )
}
