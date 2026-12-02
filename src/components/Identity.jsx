import { lazy, useEffect, useRef, useState } from 'react'
import TitleCard from './TitleCard.jsx'
import Tilt from './Tilt.jsx'
import LazyCanvas from './LazyCanvas.jsx'
import { identity } from '../data.js'

const PrintScene = lazy(() => import('../three/PrintScene.jsx'))

/** iHeal: o logo se constrói sobre a grade, como numa página de brandbook. */
function BrandbookLogo({ src, name }) {
  const ref = useRef()
  const [inView, setInView] = useState(false)
  const [run, setRun] = useState(0)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { threshold: 0.5 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      key={run}
      className={`brandbook${inView ? ' is-in' : ''}`}
      onClick={() => setRun((r) => r + 1)}
      data-cursor="refazer"
      role="img"
      aria-label={`Logo ${name}, construído sobre a grade`}
    >
      <svg className="brandbook__grid" viewBox="0 0 160 100" aria-hidden="true">
        {Array.from({ length: 17 }).map((_, i) => (
          <line key={`v${i}`} className="bb-line" style={{ '--d': `${i * 0.03}s` }} x1={i * 10} y1="0" x2={i * 10} y2="100" />
        ))}
        {Array.from({ length: 11 }).map((_, i) => (
          <line key={`h${i}`} className="bb-line" style={{ '--d': `${0.2 + i * 0.03}s` }} x1="0" y1={i * 10} x2="160" y2={i * 10} />
        ))}
        <line className="bb-axis" x1="80" y1="4" x2="80" y2="96" />
        <line className="bb-axis" x1="10" y1="50" x2="150" y2="50" />
        <circle className="bb-circle" cx="68" cy="27" r="7" style={{ '--d': '0.9s' }} />
        <circle className="bb-circle" cx="80" cy="50" r="30" style={{ '--d': '1.05s' }} />
        <circle className="bb-circle" cx="80" cy="50" r="42" style={{ '--d': '1.2s' }} />
        <rect className="bb-circle" x="58" y="20" width="44" height="60" rx="6" style={{ '--d': '1.35s' }} />
        <g className="bb-dim">
          <line x1="58" y1="86" x2="102" y2="86" />
          <line x1="58" y1="83" x2="58" y2="89" />
          <line x1="102" y1="83" x2="102" y2="89" />
          <text x="80" y="94">4x</text>
          <line x1="108" y1="20" x2="108" y2="80" />
          <line x1="105" y1="20" x2="111" y2="20" />
          <line x1="105" y1="80" x2="111" y2="80" />
          <text x="114" y="52">6x</text>
        </g>
        <text className="bb-label" x="6" y="9">CONSTRUÇÃO · GRID</text>
        <text className="bb-label bb-label--r" x="154" y="9">x = 10</text>
      </svg>
      <img src={src} alt="" className="brandbook__logo" />
    </div>
  )
}

export default function Identity() {
  return (
    <section className="identity">
      <TitleCard index="02" title={identity.title} />
      <div className="dark section">
        <div className="wrap identity__grid">
          {identity.items.map((p) => (
            <Tilt key={p.name} className="idcard" max={8} style={{ '--accent': p.accent }} data-reveal>
              <div className="idcard__logo">
                {p.name === 'Artificers' ? (
                  <LazyCanvas className="idcard__canvas" camera={{ position: [0, 1.2, 4.4], fov: 38 }} gl={{ antialias: true, alpha: true }}>
                    <PrintScene src={p.logo} />
                  </LazyCanvas>
                ) : p.name === 'iHeal' ? (
                  <BrandbookLogo src={p.logo} name={p.name} />
                ) : (
                  <img src={p.logo} alt={`Logo ${p.name}`} loading="lazy" />
                )}
                {p.name === 'Artificers' && <span className="idcard__tag">impressão 3D · clique para reimprimir</span>}
              </div>
              <div className="idcard__body">
                <h3>
                  {p.name} <span>({p.year})</span>
                </h3>
                {p.text.map((t) => (
                  <p key={t}>{t}</p>
                ))}
                <ul className="tags">
                  {p.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
              <div className="idcard__shine" />
              <span className="holo" />
            </Tilt>
          ))}
        </div>
      </div>
    </section>
  )
}
