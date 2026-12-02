// Elementos gráficos da identidade: adesivos, brilhos, rabiscos e setas
// desenhados à mão em SVG. Todos usam currentColor; tamanho via CSS (width).
// `data-speed` (ex.: 0.4) dá parallax na rolagem; a classe `deco--spin` gira.

const Svg = ({ className = '', children, viewBox = '0 0 100 100', style, ...p }) => (
  <svg viewBox={viewBox} className={`deco ${className}`} style={style} aria-hidden="true" {...p}>
    {children}
  </svg>
)

export const Sparkle = (p) => (
  <Svg {...p}>
    <path fill="currentColor" d="M50 2 C54 34 66 46 98 50 C66 54 54 66 50 98 C46 66 34 54 2 50 C34 46 46 34 50 2Z" />
  </Svg>
)

export function Star({ points = 5, ...p }) {
  const pts = []
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2
    const r = i % 2 ? 20 : 42
    pts.push(`${50 + Math.cos(a) * r},${50 + Math.sin(a) * r}`)
  }
  return (
    <Svg {...p}>
      <polygon points={pts.join(' ')} fill="currentColor" stroke="currentColor" strokeWidth="10" strokeLinejoin="round" />
    </Svg>
  )
}

export const Heart = (p) => (
  <Svg {...p}>
    <path
      fill="currentColor"
      d="M50 90 C22 70 5 52 5 32 C5 17 16 7 29 7 C39 7 46 13 50 21 C54 13 61 7 71 7 C84 7 95 17 95 32 C95 52 78 70 50 90Z"
    />
  </Svg>
)

export const Flower = ({ center = 'var(--ink)', ...p }) => (
  <Svg {...p}>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2
      return <circle key={i} cx={50 + Math.cos(a) * 25} cy={50 + Math.sin(a) * 25} r="20" fill="currentColor" />
    })}
    <circle cx="50" cy="50" r="15" fill={center} />
  </Svg>
)

export const Squiggle = (p) => (
  <Svg viewBox="0 0 200 40" {...p}>
    <path d="M6 22 Q 22 4 38 22 T 70 22 T 102 22 T 134 22 T 166 22 T 194 20" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
  </Svg>
)

/** Seta "desenhada à mão". `flip` espelha. */
export const Arrow = ({ flip, ...p }) => (
  <Svg viewBox="0 0 120 90" style={flip ? { transform: 'scaleX(-1)' } : undefined} {...p}>
    <path d="M8 14 C 40 4, 92 12, 100 64" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    <path d="M84 52 L100 70 L110 48" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
)

/** Círculo tracejado, para "circular" algo à mão. */
export const Scribble = (p) => (
  <Svg viewBox="0 0 220 110" {...p}>
    <path
      d="M120 8 C 52 4, 8 26, 10 56 C 12 88, 70 104, 124 100 C 182 96, 214 74, 210 48 C 206 22, 160 8, 96 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
  </Svg>
)

/** Adesivo em forma de pílula, levemente girado, com sombra "de vinil". */
export const Sticker = ({ children, tone = 'ink', rot = -6, className = '', ...p }) => (
  <span className={`sticker sticker--${tone} ${className}`} style={{ '--rot': `${rot}deg` }} {...p}>
    {children}
  </span>
)
