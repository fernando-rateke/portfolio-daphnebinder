import { useEffect, useRef, useState } from 'react'
import Badge from './Badge.jsx'
import Totoro from './Totoro.jsx'
import { Sparkle, Heart, Star } from './Deco.jsx'
import { gl } from '../gl/store.js'

/**
 * Tela de carregamento ao vivo (no lugar do vídeo de 2–6 MB):
 * o selo gira, o Totoro quica e o contador sobe enquanto as fontes,
 * a página e as texturas do hero carregam. Depois a tela sobe como uma cortina
 * e o Totoro 3D cai no selo do hero.
 */
export default function Loader({ onDone }) {
  const [n, setN] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [gone, setGone] = useState(false)
  const done = useRef(false)

  useEffect(() => {
    const start = performance.now()
    const ready = { fonts: false, load: document.readyState === 'complete' }
    document.fonts?.ready.then(() => (ready.fonts = true)) ?? (ready.fonts = true)
    const onLoad = () => (ready.load = true)
    window.addEventListener('load', onLoad)
    let v = 0
    let raf
    const loop = () => {
      const t = performance.now() - start
      const badge = !gl.on || window.__badgeReady
      const all = (ready.fonts && ready.load && badge) || t > 7000
      const target = Math.min(1, t / 1500) * (all ? 1 : 0.86)
      v += (target - v) * 0.09
      setN(Math.round(v * 100))
      if (all && v > 0.995 && !done.current) {
        done.current = true
        setN(100)
        setTimeout(() => {
          setLeaving(true)
          setTimeout(onDone, 280)
          setTimeout(() => setGone(true), 1200)
        }, 220)
        return
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('load', onLoad)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (gone) return null
  return (
    <div className={`loader${leaving ? ' loader--leave' : ''}`} role="progressbar" aria-label="Carregando" aria-valuenow={n} aria-valuemin={0} aria-valuemax={100}>
      <div className="loader__panel">
        <p className="loader__top">
          <span>Portfólio</span>
          <span>2015 — {new Date().getFullYear()}</span>
        </p>
        <div className="loader__center">
          <Sparkle className="loader__deco loader__deco--1" />
          <Heart className="loader__deco loader__deco--2" />
          <Star className="loader__deco loader__deco--3" />
          <Badge size="min(46vw, 300px)" className="loader__badge spin" color="#1a1a1a">
            <Totoro body="#1a1a1a" belly="rgba(255,255,255,0.55)" className="loader__totoro" />
          </Badge>
        </div>
        <div className="loader__bottom">
          <span className="loader__count" aria-hidden="true">
            {String(n).padStart(3, '0')}
          </span>
          <span className="loader__name">
            Graphics by <b>Daphne Binder</b>
          </span>
        </div>
        <div className="loader__bar" style={{ transform: `scaleX(${n / 100})` }} />
      </div>
    </div>
  )
}
