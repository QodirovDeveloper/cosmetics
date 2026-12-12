import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { LoaderCircle, LocateFixed, MapPin } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { LatLng } from '@shared/types'
import { t } from '../i18n'
import { getLocation } from '../lib/telegram'
import { toast } from '../lib/toast'

/* OpenStreetMap through Leaflet: free, no key. The pin stays in the middle and the user moves the map under it;
   nothing is picked until the user moves the map or asks for the phone's location, so an untouched map never
   sends the city centre as an address. readOnly shows a fixed point (checkout, order). Loaded only with a map. */
const TERMIZ: LatLng = { latitude: 37.2242, longitude: 67.2783 }
const round = (n: number) => Math.round(n * 1e6) / 1e6

export default function MapPicker({ value, onChange, readOnly = false }:
  { value: LatLng | null; onChange?: (place: LatLng) => void; readOnly?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const changed = useRef(onChange)
  useEffect(() => { changed.current = onChange })
  const [locating, setLocating] = useState(false)

  useEffect(() => {
    const start = value ?? TERMIZ
    const free = !readOnly
    const m = L.map(box.current!, { zoomControl: false, dragging: free, touchZoom: free, scrollWheelZoom: free, doubleClickZoom: free, boxZoom: false, keyboard: false })
      .setView([start.latitude, start.longitude], value ? 16 : 13)
    m.attributionControl.setPrefix(false)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m)
    m.on('moveend', () => {
      const c = m.getCenter()
      changed.current?.({ latitude: round(c.lat), longitude: round(c.lng) })
    })
    map.current = m
    return () => {
      m.remove()
      map.current = null
    }
    /* the map is made once; a read-only map gets a new `key` when its point changes */
  }, [])

  const locate = async () => {
    setLocating(true)
    const place = await getLocation()
    setLocating(false)
    if (place) map.current?.setView([place.latitude, place.longitude], 17)
    else toast(t('locationFailed'), 'error')
  }

  return (
    <div className={`relative overflow-hidden rounded-3xl ${readOnly ? 'h-40' : 'h-64'}`}>
      <div ref={box} className="absolute inset-0 z-0" />
      <MapPin
        className="pointer-events-none absolute top-1/2 left-1/2 z-10 size-10 -translate-x-1/2 -translate-y-full fill-brand text-white drop-shadow-md"
        strokeWidth={1.5}
      />
      {!readOnly && (
        <button
          type="button"
          onClick={locate}
          disabled={locating}
          className="absolute right-2 bottom-6 z-10 flex h-10 items-center gap-1.5 rounded-full bg-glass px-3.5 text-sm font-medium shadow-float backdrop-blur-md"
        >
          {locating ? <LoaderCircle className="size-4 animate-spin" /> : <LocateFixed className="size-4 text-brand" />}
          {t('myLocation')}
        </button>
      )}
    </div>
  )
}
