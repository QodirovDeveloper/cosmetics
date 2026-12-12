/* Daily revenue as columns (one series, so no legend: the card's title says what is drawn). Thin columns with a
   rounded top, hairline grid, rounded ticks; hovering, tapping or the arrow keys show a day's numbers, and
   "Jadval" shows every day as a table (the data never hides behind hover). */
import { useEffect, useRef, useState } from 'react'
import { formatDate, formatNumber } from '@shared/format'
import type { DayStat } from '../types'

const HEIGHT = 220
const PAD = { top: 16, right: 8, bottom: 26, left: 72 }

/** 1 250 000 → "1,3 mln", 480 000 → "480 ming" (axis ticks only; tooltips and tables show the full sum). */
export function compactSum(v: number): string {
  if (v >= 999_500) {
    const mln = v / 1_000_000
    return `${mln >= 10 ? Math.round(mln) : String(Math.round(mln * 10) / 10).replace('.', ',')} mln`
  }
  if (v >= 1_000) return `${Math.round(v / 1_000)} ming`
  return String(v)
}
function niceStep(raw: number) {
  const p = 10 ** Math.floor(Math.log10(raw || 1))
  return [1, 2, 5, 10].map(m => m * p).find(s => s >= raw) ?? p * 10
}

export default function SalesChart({ days }: { days: DayStat[] }) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(640)
  const [active, setActive] = useState<number | null>(null)
  const [table, setTable] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(280, entry.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
    /* the chart's box is new after the table view, so watch it again */
  }, [table])

  const step = niceStep(Math.max(...days.map(d => d.revenue), 1) / 4)
  const top = step * Math.ceil(Math.max(...days.map(d => d.revenue), 1) / step)
  const plotW = width - PAD.left - PAD.right
  const plotH = HEIGHT - PAD.top - PAD.bottom
  const slot = plotW / Math.max(days.length, 1)
  const barW = Math.max(2, Math.min(24, slot - 2))
  const y = (v: number) => PAD.top + plotH - (v / top) * plotH
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step)
  const shown = active !== null ? days[active] : null
  const labelEvery = Math.ceil(days.length / Math.max(2, Math.floor(plotW / 64)))

  return (
    <div>
      <div className="mb-2 flex justify-end">
        <div className="flex rounded-full bg-fill p-0.5 text-xs font-semibold">
          {(['Grafik', 'Jadval'] as const).map((name, i) => (
            <button key={name} type="button" aria-pressed={table === (i === 1)} onClick={() => setTable(i === 1)}
              className={`rounded-full px-3 py-1 ${table === (i === 1) ? 'bg-elevated shadow-sm' : 'text-muted'}`}>{name}</button>
          ))}
        </div>
      </div>
      {table ? (
        <div className="max-h-72 overflow-y-auto text-sm">
          <table className="w-full tabular-nums">
            <thead className="sticky top-0 bg-elevated text-left text-xs text-muted"><tr><th className="py-1.5">Kun</th><th>Buyurtmalar</th><th>Yetkazilgan</th><th className="text-right">Tushum</th></tr></thead>
            <tbody className="divide-y divide-edge">
              {days.map(d => <tr key={d.day}><td className="py-1.5">{formatDate(d.day, false)}</td><td>{d.orders}</td><td>{d.delivered}</td><td className="text-right">{formatNumber(d.revenue)}</td></tr>)}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          ref={box}
          tabIndex={0}
          aria-label="Kunlik tushum grafigi. Strelkalar bilan kunlarni tanlang."
          onKeyDown={e => {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
            e.preventDefault()
            setActive(i => Math.min(days.length - 1, Math.max(0, (i ?? days.length) + (e.key === 'ArrowLeft' ? -1 : 1))))
          }}
          onBlur={() => setActive(null)}
          className="relative rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          <svg width={width} height={HEIGHT} className="block" onPointerLeave={() => setActive(null)}>
            {ticks.map(v => (
              <g key={v}>
                <line x1={PAD.left} x2={width - PAD.right} y1={y(v)} y2={y(v)} stroke="var(--edge)" />
                <text x={PAD.left - 8} y={y(v)} dy="0.32em" textAnchor="end" className="fill-[var(--muted)] text-[11px] tabular-nums">{compactSum(v)}</text>
              </g>
            ))}
            {days.map((d, i) => {
              const x = PAD.left + i * slot + (slot - barW) / 2
              const h = Math.max(0, y(0) - y(d.revenue))
              const r = Math.min(4, h, barW / 2)
              return (
                <g key={d.day}>
                  {h > 0 && (
                    <path
                      d={`M${x},${y(0)} V${y(0) - h + r} Q${x},${y(0) - h} ${x + r},${y(0) - h} H${x + barW - r} Q${x + barW},${y(0) - h} ${x + barW},${y(0) - h + r} V${y(0)} Z`}
                      fill="var(--brand)"
                      opacity={active === null || active === i ? 1 : 0.45}
                    />
                  )}
                  {i % labelEvery === 0 && (
                    <text x={x + barW / 2} y={HEIGHT - 8} textAnchor="middle" className="fill-[var(--muted)] text-[11px]">{d.day.slice(8, 10)}.{d.day.slice(5, 7)}</text>
                  )}
                  <rect x={PAD.left + i * slot} y={PAD.top} width={slot} height={plotH} fill="transparent" onPointerEnter={() => setActive(i)} onClick={() => setActive(i)} />
                </g>
              )
            })}
          </svg>
          {shown && active !== null && (
            <div
              className="pointer-events-none absolute top-1 z-10 w-44 rounded-2xl border border-edge bg-elevated px-3 py-2 text-xs shadow-float"
              style={{ left: Math.min(width - 184, Math.max(0, PAD.left + active * slot + slot / 2 - 88)) }}
            >
              <p className="text-base font-semibold">{formatNumber(shown.revenue)} soʻm</p>
              <p className="text-muted">{formatDate(shown.day, false)}</p>
              <p className="mt-1 text-muted">Buyurtmalar: {shown.orders} · yetkazilgan: {shown.delivered}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
