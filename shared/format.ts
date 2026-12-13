/* How numbers, dates and phones are shown in both apps. The backend sends UTC; the shop works in Tashkent time
   (UTC+5 all year, no daylight saving), so dates are shifted by hand instead of relying on the phone's locale data. */

/** 189000 → "189 000", 98000.5 → "98 000,50". The ru-RU rules give exactly the Uzbek look (spaces between thousands,
 *  a decimal comma) and are present in every browser's locale data. */
export function formatNumber(value: number): string {
  const cents = Math.round(value * 100) % 100 !== 0
  return new Intl.NumberFormat('ru-RU', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: 2 }).format(value)
}

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']
const TASHKENT_MS = 5 * 3600_000
const pad = (n: number) => String(n).padStart(2, '0')
const ZONE = /(Z|[+-]\d\d:?\d\d)$/i

/** The backend sends UTC ("…Z"); a time that comes without a zone is read as UTC too, never as the phone's own time. */
export const parseTime = (iso: string) => Date.parse(iso.includes('T') && !ZONE.test(iso) ? `${iso}Z` : iso)

/** "12-dekabr 2026, 14:30"; withTime=false leaves out the time */
export function formatDate(iso: string, withTime = true): string {
  const d = new Date(parseTime(iso) + TASHKENT_MS)
  const day = `${d.getUTCDate()}-${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
  return withTime ? `${day}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}` : day
}
export function formatTime(iso: string): string {
  const d = new Date(parseTime(iso) + TASHKENT_MS)
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
}

/** ISO (UTC) → the value of <input type="datetime-local"> in Tashkent time ("2026-12-12T14:30"), and back. */
export const toLocalInput = (iso: string | null) => (iso ? new Date(parseTime(iso) + TASHKENT_MS).toISOString().slice(0, 16) : '')
export const fromLocalInput = (value: string) => (value ? `${value}:00+05:00` : null)
/** A day in Tashkent as YYYY-MM-DD (date filters): today, or `days` before/after it. */
export const tashkentDay = (days = 0) => new Date(Date.now() + TASHKENT_MS + days * 86_400_000).toISOString().slice(0, 10)

/** "+998901234567" → "+998 90 123 45 67" */
export const formatPhone = (phone: string) => phone.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, '+998 $1 $2 $3 $4')

/** What the user typed → E.164, or null when it is not an Uzbek number ("90 123 45 67" and "+998 90…" both work). */
export function toE164(input: string): string | null {
  const digits = input.replace(/\D/g, '')
  const local = digits.length === 12 && digits.startsWith('998') ? digits.slice(3) : digits
  /* 9 digits after +998; Uzbek operator and city codes never start with 0 or 1 */
  return /^[2-9]\d{8}$/.test(local) ? `+998${local}` : null
}

/** A phone field holds the digits after a fixed "+998": at most 9, grouped as they are typed ("90 123 45 67").
 *  A pasted full number ("+998 90 …", "998…") loses its country code; anything past 9 digits is dropped. */
export function maskPhone(input: string): string {
  let digits = input.replace(/\D/g, '')
  if (digits.length >= 12 && digits.startsWith('998')) digits = digits.slice(3)
  digits = digits.slice(0, 9)
  return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7)].filter(Boolean).join(' ')
}

export const mapLink = ({ latitude, longitude }: { latitude: number; longitude: number }) =>
  `https://maps.google.com/?q=${latitude},${longitude}`
