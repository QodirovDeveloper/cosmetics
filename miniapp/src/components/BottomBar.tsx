import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { t } from '../i18n'
import { useGoBack } from './PageHeader'
import { RoundButton } from './ui'

/** The bottom of a page with one main action (product, cart, checkout, registration): back on the left, the
 *  action (a pill button, a stepper) filling the rest, floating over the page. */
export default function BottomBar({ children, onBack }: { children?: ReactNode; onBack?: () => void }) {
  const goBack = useGoBack()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 pb-safe">
      <div className="pointer-events-auto mx-auto mb-4 flex max-w-xl items-center gap-3 px-4">
        <RoundButton label={t('back')} size="lg" onClick={onBack ?? goBack}>
          <ArrowLeft className="size-6" />
        </RoundButton>
        {children && <div className="flex min-w-0 flex-1 items-center gap-3">{children}</div>}
      </div>
    </div>
  )
}
