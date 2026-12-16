/* The part of Telegram.WebApp this app uses (core.telegram.org/bots/webapps). index.html loads telegram-web-app.js.
   Opened in a normal browser, WebApp has no initData: `tg` is null, the catalog still works and actions that need
   an account ask to open the bot. Every newer call is checked against the user's Telegram version. */
import { useEffect } from 'react'
import type { LatLng } from '@shared/types'

interface TgButton { show(): void; hide(): void; onClick(fn: () => void): void; offClick(fn: () => void): void }
interface TgLocationManager {
  isInited: boolean
  isLocationAvailable: boolean
  init(done?: () => void): void
  getLocation(done: (place: LatLng | null) => void): void
}
interface TgWebApp {
  initData: string
  initDataUnsafe: { start_param?: string }
  colorScheme: 'light' | 'dark'
  isVersionAtLeast(version: string): boolean
  ready(): void
  expand(): void
  setHeaderColor(color: string): void
  setBackgroundColor(color: string): void
  setBottomBarColor?(color: string): void
  disableVerticalSwipes?(): void
  openTelegramLink(url: string): void
  openLink(url: string): void
  showConfirm(message: string, done: (ok: boolean) => void): void
  requestContact(done: (sent: boolean) => void): void
  onEvent(event: string, fn: () => void): void
  BackButton: TgButton
  HapticFeedback: {
    impactOccurred(style: 'light' | 'medium'): void
    notificationOccurred(type: 'error' | 'success' | 'warning'): void
  }
  LocationManager?: TgLocationManager
}
declare global { interface Window { Telegram?: { WebApp?: TgWebApp } } }

const webApp = window.Telegram?.WebApp
/** Telegram.WebApp when the page runs inside Telegram, otherwise null. */
export const tg: TgWebApp | null = webApp?.initData ? webApp : null
export const atLeast = (version: string) => Boolean(tg?.isVersionAtLeast(version))

export const BOT: string = import.meta.env.VITE_BOT || 'KoreaCosmeticsTermizBot'
export const botLink = (start?: string) => `https://t.me/${BOT}${start ? `?start=${start}` : ''}`
export const productLink = (id: number) => `https://t.me/${BOT}?startapp=p_${id}`
/** p_12, o_1024 or checkout: from a t.me/<bot>?startapp= link, or ?start= when the bot's button opened the app */
export const startParam = tg?.initDataUnsafe.start_param ?? new URLSearchParams(location.search).get('start') ?? ''

export function setupTelegram(onScheme: (dark: boolean) => void) {
  const media = matchMedia('(prefers-color-scheme: dark)')
  const scheme = () => onScheme(tg ? tg.colorScheme === 'dark' : media.matches)
  scheme()
  if (!tg) {
    media.addEventListener('change', scheme)
    return
  }
  tg.ready()
  tg.expand()
  /* a swipe down in a long list scrolls it instead of closing the Mini App */
  if (atLeast('7.7')) tg.disableVerticalSwipes?.()
  tg.onEvent('themeChanged', scheme)
}

/** Telegram's own header and bottom bar in the page's background colour. */
export function paintTelegram(color: string) {
  try {
    if (atLeast('6.9')) tg?.setHeaderColor(color)
    if (atLeast('6.1')) tg?.setBackgroundColor(color)
    if (atLeast('7.10')) tg?.setBottomBarColor?.(color)
  } catch { /* an older Telegram keeps its own colours */ }
}

/** Telegram's back button in the header while `onBack` is set (pages below the tab bar). */
export function useBackButton(onBack: (() => void) | null) {
  useEffect(() => {
    if (!tg || !onBack || !atLeast('6.1')) return
    tg.BackButton.onClick(onBack)
    tg.BackButton.show()
    return () => {
      tg.BackButton.offClick(onBack)
      tg.BackButton.hide()
    }
  }, [onBack])
}

export function haptic(kind: 'tap' | 'success' | 'error') {
  if (!tg || !atLeast('6.1')) return
  if (kind === 'tap') tg.HapticFeedback.impactOccurred('light')
  else tg.HapticFeedback.notificationOccurred(kind)
}

export function confirmDialog(message: string): Promise<boolean> {
  if (tg && atLeast('6.2')) return new Promise(resolve => tg.showConfirm(message, resolve))
  return Promise.resolve(window.confirm(message))
}

/** A t.me link inside Telegram (the bot chat, the share list); any other link in the phone's browser. */
export function openLink(url: string) {
  if (tg && url.startsWith('https://t.me/')) tg.openTelegramLink(url)
  else if (tg) tg.openLink(url)
  else window.open(url, '_blank', 'noopener')
}
export const openBot = (start?: string) => openLink(botLink(start))
export function share(url: string, text: string) {
  openLink(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`)
}

/** The phone number goes to the bot as a contact (Bot API 6.9+); the bot saves it and GET /me shows it. */
export function requestContact(): Promise<boolean> {
  if (!tg || !atLeast('6.9')) return Promise.resolve(false)
  return new Promise(resolve => tg.requestContact(resolve))
}

/** The phone's location: Telegram's LocationManager (8.0+), else the browser's geolocation; null when refused. */
export function getLocation(): Promise<LatLng | null> {
  const lm = atLeast('8.0') ? tg?.LocationManager : undefined
  if (lm) {
    return new Promise(resolve => {
      const ask = () => (lm.isLocationAvailable ? lm.getLocation(p => resolve(p && { latitude: p.latitude, longitude: p.longitude })) : resolve(null))
      if (lm.isInited) ask()
      else lm.init(ask)
    })
  }
  if (!navigator.geolocation) return Promise.resolve(null)
  return new Promise(resolve => {
    navigator.geolocation.getCurrentPosition(
      p => resolve({ latitude: p.coords.latitude, longitude: p.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 15_000 },
    )
  })
}
