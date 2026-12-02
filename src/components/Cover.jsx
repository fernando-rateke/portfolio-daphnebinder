import { useEffect, useRef, useState } from 'react'
import Badge from './Badge.jsx'
import Totoro from './Totoro.jsx'
import { sound } from '../fx/sound.js'

/**
 * Capa de entrada: a pessoa escolhe entrar com ou sem som
 * (os navegadores só deixam tocar som depois de um clique).
 * Depois a capa se dissolve devagar e revela o hero, onde o Totoro já estava
 * sentado no nome — ele se vira, percebe a visita e dá tchau.
 */
export default function Cover({ onEnter }) {
  const [leaving, setLeaving] = useState(false)
  const first = useRef()

  useEffect(() => {
    first.current?.focus({ preventScroll: true })
  }, [])

  const enter = (withSound) => {
    if (leaving) return
    sound.set(withSound)
    setLeaving(true)
    try {
      sessionStorage.setItem('entered', '1')
    } catch {}
    setTimeout(onEnter, 1300)
  }

  return (
    <div className={`cover${leaving ? ' cover--leave' : ''}`} role="dialog" aria-modal="true" aria-label="Entrar no portfólio">
      <div className="cover__inner">
        <Badge size="min(44vw, 210px)" className="cover__badge spin" color="#1a1a1a">
          <Totoro body="#1a1a1a" belly="rgba(255,255,255,0.55)" className="cover__totoro" />
        </Badge>
        <h1 className="cover__name">Daphne Binder</h1>
        <p className="cover__sub">Portfólio de design · 2015 — {new Date().getFullYear()}</p>
        <div className="cover__actions">
          <button ref={first} className="cover__btn cover__btn--sound" onClick={() => enter(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
              <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Entrar com som
          </button>
          <button className="cover__btn" onClick={() => enter(false)}>
            Entrar sem som
          </button>
        </div>
        <p className="cover__note">Dá para ligar ou desligar o som a qualquer momento, lá no menu.</p>
      </div>
    </div>
  )
}
