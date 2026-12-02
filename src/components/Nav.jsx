import { useEffect, useState } from 'react'
import { sound } from '../fx/sound.js'
import { inkWipe } from '../fx/ink.js'

const links = [
  ['#sobre', 'Sobre'],
  ['#trabalhos', 'Trabalhos'],
  ['#uiux', 'UI/UX'],
  ['#contato', 'Contato'],
]

export const scrollTo = (hash, e) => {
  const el = document.querySelector(hash)
  if (!el) return
  // a tinta cobre a tela, a página pula para a seção por baixo e a tinta escorre
  inkWipe(
    () => {
      const y = el.getBoundingClientRect().top + window.scrollY
      if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true })
      else window.scrollTo(0, y)
    },
    e ? { x: e.clientX, y: e.clientY } : null,
  )
}

function SoundToggle() {
  const [on, setOn] = useState(sound.on)
  useEffect(() => sound.subscribe(setOn), [])
  return (
    <button className={`nav__sound${on ? ' is-on' : ''}`} onClick={() => sound.toggle()} aria-pressed={on} aria-label={on ? 'Desligar sons' : 'Ligar sons'} title={on ? 'Desligar sons' : 'Ligar sons'}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
        {on ? (
          <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        ) : (
          <path d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        )}
      </svg>
    </button>
  )
}

export default function Nav({ onReplay }) {
  return (
    <header className="nav">
      <a href="#top" className="nav__logo" onClick={(e) => (e.preventDefault(), scrollTo('#top', e))}>
        Daphne<b>Binder</b>
      </a>
      <nav aria-label="Seções">
        {links.map(([h, l]) => (
          <a key={h} href={h} className={h === '#contato' ? 'nav__cta' : ''} onClick={(e) => (e.preventDefault(), scrollTo(h, e))}>
            {l}
          </a>
        ))}
        <SoundToggle />
        <button className="nav__replay" onClick={onReplay} title="Assistir à intro novamente" aria-label="Assistir à intro novamente">
          ▶
        </button>
      </nav>
    </header>
  )
}
