import { go } from '../router.js'

const links = [
  ['#sobre', 'Sobre'],
  ['#indice', 'Trabalhos'],
  ['#uiux', 'UI/UX'],
  ['#contato', 'Contato'],
]

export const scrollTo = (hash) => go('/' + hash)

export default function Nav({ onReplay }) {
  return (
    <header className="nav">
      <a href="/" className="nav__logo" onClick={(e) => (e.preventDefault(), go('/'))}>
        <span className="nav__dot" aria-hidden="true" />
        Daphne<b>Binder</b>
      </a>
      <nav aria-label="Seções">
        {links.map(([h, l]) => (
          <a key={h} href={'/' + h} className={h === '#contato' ? 'nav__cta' : ''} onClick={(e) => (e.preventDefault(), scrollTo(h))}>
            {l}
          </a>
        ))}
        <button className="nav__replay" onClick={onReplay} title="Assistir à intro novamente" aria-label="Assistir à intro novamente">
          ▶
        </button>
      </nav>
    </header>
  )
}
