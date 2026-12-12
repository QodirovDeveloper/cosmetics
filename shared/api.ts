/* The one way both apps talk to the backend: JSON in and out; every failure becomes an ApiError whose `detail`
   is shown to the user and whose `code` drives the logic (docs/API.md, "Xato kodlari"). */

export const API_URL: string = import.meta.env.DEV ? '/api/v1' : import.meta.env.VITE_API_URL

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  constructor(status: number, code: string, detail: string) {
    super(detail)
    this.status = status
    this.code = code
  }
}
export const errorCode = (e: unknown) => (e instanceof ApiError ? e.code : '')

type QueryValue = string | number | boolean | number[] | null | undefined
export type Query = Record<string, QueryValue>
interface Options {
  method?: string
  body?: unknown
  query?: Query
  form?: FormData
  /** false for the sign-in call itself: a 401 there must not start another sign-in */
  retry401?: boolean
}

const session: { token: string | null; renew: (() => Promise<boolean>) | null } = { token: null, renew: null }
export const setToken = (token: string | null) => { session.token = token }
/** For requests that cannot go through api(): file downloads and uploads with progress (admin panel). */
export const getToken = () => session.token
/** How an app gets a fresh token after a 401: the Mini App signs in with initData again, the admin goes to login. */
export const onUnauthorized = (renew: () => Promise<boolean>) => { session.renew = renew }

/** `?a=1&brand_ids=2&brand_ids=3`; empty values are left out, arrays repeat the key. */
export function queryString(query: Query = {}): string {
  const s = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value)) value.forEach(v => s.append(key, String(v)))
    else s.append(key, String(value))
  }
  const text = s.toString()
  return text ? `?${text}` : ''
}

/* The shop speaks Uzbek only, so the server answers in Uzbek too, whatever language a customer's Telegram uses. */
const NO_NETWORK = 'Internet bilan aloqa yoʻq. Qayta urinib koʻring.'
const SERVER_ERROR = 'Xatolik yuz berdi. Birozdan keyin qayta urinib koʻring.'

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const { method, body, query, form, retry401 = true } = options
  const headers: Record<string, string> = { 'Accept-Language': 'uz' }
  if (session.token) headers.Authorization = `Bearer ${session.token}`
  let payload: BodyInit | undefined = form
  if (!form && body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  let res: Response
  try {
    res = await fetch(API_URL + path + queryString(query), { method: method ?? (payload ? 'POST' : 'GET'), headers, body: payload })
  } catch {
    throw new ApiError(0, 'network', NO_NETWORK)
  }
  if (res.status === 401 && retry401 && session.renew && (await session.renew())) {
    return api<T>(path, { ...options, retry401: false })
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null)
    const detail = typeof data?.detail === 'string' ? data.detail : SERVER_ERROR
    throw new ApiError(res.status, typeof data?.code === 'string' ? data.code : 'error', detail)
  }
  return (res.status === 204 ? undefined : await res.json()) as T
}
