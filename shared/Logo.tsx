/* The shop's logo (sent by the owner as a picture), redrawn as SVG so it is sharp at any size: a rose drop with a
   leaf, a gold sparkle, "KOREA" in a display serif (DM Serif Display, turned into a path so no extra font loads),
   "COSMETICS" and "TERMIZ" in the app's Montserrat. */

const KOREA = {
  w: 312.2,
  h: 69.6,
  d: 'M24.9 67.8L0 67.8L0 66.8L2.1 66Q4.1 65.3 4.7 64.1Q5.3 62.9 5.3 61L5.3 61L5.3 8.7Q5.3 6.7 4.7 5.5Q4.1 4.3 2.1 3.6L2.1 3.6L0 2.8L0 1.8L24.9 1.8L24.9 2.8L22.7 3.7Q21.0 4.3 20.4 5.5Q19.8 6.7 19.8 8.8L19.8 8.8L19.8 61.1Q19.8 63.1 20.5 64.2Q21.1 65.3 23.0 66L23.0 66L24.9 66.8L24.9 67.8ZM62.3 67.8L36.9 67.8L36.9 66.8L38.2 66.4Q40.2 65.8 40.3 64.4Q40.4 63 39.1 61.2L39.1 61.2L19.9 33.9L45.2 8.1Q46.6 6.7 46.8 5.4Q46.9 4.1 44.8 3.4L44.8 3.4L43.1 2.8L43.1 1.8L57.7 1.8L57.7 2.8L55.1 3.6Q52.9 4.3 51.6 5.3Q50.3 6.3 48.6 8.0L48.6 8.0L30.7 26.3L54.2 60.6Q55.7 62.8 57.0 64.2Q58.4 65.6 60.9 66.4L60.9 66.4L62.3 66.8L62.3 67.8ZM96.7 69.6L96.7 69.6Q90.6 69.6 85.0 67.4Q79.3 65.2 74.9 60.8Q70.4 56.5 67.8 50Q65.2 43.5 65.2 34.8L65.2 34.8Q65.2 26.2 67.8 19.7Q70.4 13.2 74.9 8.8Q79.4 4.5 85.1 2.3Q90.7 0 96.7 0L96.7 0Q102.8 0 108.5 2.1Q114.1 4.3 118.6 8.6Q123 13.0 125.6 19.5Q128.2 26.1 128.2 34.8L128.2 34.8Q128.2 43.3 125.6 49.8Q123 56.4 118.6 60.8Q114.1 65.1 108.5 67.3Q102.8 69.6 96.7 69.6ZM96.7 67.5L96.7 67.5Q102.2 67.5 105.6 64.5Q109 61.6 110.6 54.4Q112.1 47.3 112.1 34.8L112.1 34.8Q112.1 22.2 110.6 15.0Q109 7.9 105.6 4.9Q102.2 2 96.7 2L96.7 2Q91.3 2 87.9 4.9Q84.5 7.9 83.0 15.0Q81.4 22.2 81.4 34.8L81.4 34.8Q81.4 47.3 83.0 54.4Q84.5 61.6 87.9 64.5Q91.3 67.5 96.7 67.5ZM158 67.8L132.4 67.8L132.4 66.8L134.5 66.1Q136.5 65.4 137.1 64.3Q137.7 63.1 137.7 61L137.7 61L137.7 8.7Q137.7 6.7 137.1 5.5Q136.6 4.4 134.7 3.7L134.7 3.7L132.4 2.8L132.4 1.8L161 1.8Q172.8 1.8 179.1 6.2Q185.4 10.7 185.4 18.6L185.4 18.6Q185.4 23.0 182.1 27.4Q178.8 31.8 171.7 34.2L171.7 34.2L185.6 61.8Q186.5 63.5 187.6 64.5Q188.8 65.6 190.7 66.4L190.7 66.4L192 66.9L192 67.8L174.1 67.8L159.3 36.3L152.5 36.3L152.5 61Q152.5 62.9 153.1 64.1Q153.7 65.3 155.6 65.9L155.6 65.9L158 66.8L158 67.8ZM152.5 3.8L152.5 34.3L157.3 34.3Q164.5 34.3 167.7 30.4Q170.9 26.6 170.9 19.0L170.9 19.0Q170.9 11.3 167.9 7.5Q164.9 3.8 157.8 3.8L157.8 3.8L152.5 3.8ZM245.1 67.8L195.2 67.8L195.2 66.8L197.5 65.9Q199.2 65.2 199.8 64.0Q200.5 62.9 200.5 60.9L200.5 60.9L200.5 8.7Q200.5 6.7 199.9 5.5Q199.4 4.4 197.5 3.7L197.5 3.7L195.2 2.8L195.2 1.8L243.1 1.8L243.7 17.2L242.7 17.2L238.4 7.8Q237.5 6.0 236.5 4.9Q235.5 3.8 233.5 3.8L233.5 3.8L215.5 3.8L215.5 32.7L226.2 32.7Q228.2 32.7 229.3 31.6Q230.3 30.6 231.1 28.8L231.1 28.8L233.1 24.8L234.1 24.8L234.1 42.8L233.1 42.8L231.1 38.6Q230.2 36.8 229.2 35.7Q228.2 34.7 226.2 34.7L226.2 34.7L215.5 34.7L215.5 65.8L235.7 65.8Q237.7 65.8 238.8 64.8Q239.9 63.7 240.6 61.8L240.6 61.8L244.7 52.4L245.7 52.4L245.1 67.8ZM263.1 67.8L249.3 67.8L249.3 66.8L251.8 65.9Q253.8 65.1 254.9 63.9Q256 62.8 256.7 60.7L256.7 60.7L277.3 1.6L285.8 1.6L306.1 61.1Q306.9 63.3 307.9 64.5Q308.9 65.6 311 66.4L311 66.4L312.2 66.8L312.2 67.8L286.8 67.8L286.8 66.8L288.3 66.3Q290.4 65.5 290.9 64.0Q291.3 62.6 290.7 60.6L290.7 60.6L286 46.2L263.8 46.2L259 60.3Q258.3 62.5 258.6 63.8Q258.8 65.1 260.9 65.9L260.9 65.9L263.1 66.8L263.1 67.8ZM275.3 13.1L264.5 44.2L285.4 44.2L275.3 13.1Z',
}
const DROP = 'M50 0C50 0 8 48 8 76C8 100 27 118 50 118C73 118 92 100 92 76C92 48 50 0 50 0Z'
const LEAF = 'M40 101C27 86 33 64 60 55C68 73 63 93 40 101Z'
const SPARK = 'M0-16Q2-2 16 0Q2 2 0 16Q-2 2-16 0Q-2-2 0-16Z'
const PINK = '#e8566f'
const ROSE = '#c93d63'
const GOLD = '#d4a35a'

/** The drop with the leaf and the sparkle, in a 128 × 124 box. */
function Mark() {
  return (
    <>
      <path d={DROP} fill={PINK} />
      <path d={LEAF} fill="#fff" />
      <path d="M42 98 58 60" stroke={PINK} strokeWidth="3.2" strokeLinecap="round" />
      <path d={SPARK} transform="translate(110 20)" fill={GOLD} />
    </>
  )
}

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg viewBox="0 0 128 124" width={size} height={(size * 124) / 128} aria-hidden="true">
      <Mark />
    </svg>
  )
}

/** The mark with KOREA / COSMETICS beside it: page headers; `light` for use over a picture. */
export function Logo({ light = false }: { light?: boolean }) {
  const height = 19
  return (
    <div className="flex items-center gap-2" role="img" aria-label="Korea Cosmetics Termiz">
      <LogoMark size={34} />
      <div className="flex flex-col items-start leading-none">
        <svg viewBox={`0 0 ${KOREA.w} ${KOREA.h}`} height={height} width={(height * KOREA.w) / KOREA.h} aria-hidden="true">
          <path d={KOREA.d} className={light ? 'fill-white' : 'fill-burgundy'} />
        </svg>
        <span className={`mt-1 text-[8.5px] font-semibold tracking-[0.36em] ${light ? 'text-white' : 'text-brand'}`}>COSMETICS</span>
      </div>
    </div>
  )
}

/** The full round badge, as the owner's picture: splash screen and the guest's profile. */
export function LogoBadge({ size = 168 }: { size?: number }) {
  const scale = 0.96
  return (
    <svg viewBox="0 0 640 640" width={size} height={size} role="img" aria-label="Korea Cosmetics Termiz">
      <circle cx="320" cy="320" r="315" className="fill-[var(--logo-paper)]" stroke={PINK} strokeWidth="8" />
      <circle cx="320" cy="320" r="297" fill="none" stroke={GOLD} strokeWidth="2.5" />
      <g transform="translate(262 140) scale(1.12)">
        <Mark />
      </g>
      <path d={KOREA.d} transform={`translate(${320 - (KOREA.w * scale) / 2} 338) scale(${scale})`} className="fill-burgundy" />
      <text x="320" y="452" textAnchor="middle" fontWeight="600" fontSize="34" letterSpacing="10" fill={ROSE} fontFamily="'Montserrat Variable', Montserrat, sans-serif">
        COSMETICS
      </text>
      <path d="M196 489h48M396 489h48" stroke={GOLD} strokeWidth="2.5" />
      <text x="320" y="498" textAnchor="middle" fontWeight="500" fontSize="23" letterSpacing="6" className="fill-burgundy" fontFamily="'Montserrat Variable', Montserrat, sans-serif">
        TERMIZ
      </text>
    </svg>
  )
}
