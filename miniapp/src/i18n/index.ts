/* Interface texts, Uzbek only (Latin, with ʻ and ʼ): every word the customer sees is in uz.ts. Product, category and
   brand names come from the backend as the admin wrote them. */
import { formatNumber } from '@shared/format'
import uz from './uz'

export type TKey = keyof typeof uz

/** t('itemsCount', { n: 3 }) → "3 ta mahsulot" */
export function t(key: TKey, vars?: Record<string, string | number>): string {
  let text: string = uz[key]
  if (vars) for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, String(v))
  return text
}

export const money = (value: number) => `${formatNumber(value)} ${t('som')}`
