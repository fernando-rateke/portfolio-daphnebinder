import TitleCard from './TitleCard.jsx'
import Tilt from './Tilt.jsx'
import { identity } from '../data.js'
import { linkProps } from '../router.js'
import { Sticker } from './Deco.jsx'

export default function Identity() {
  return (
    <section className="identity" data-guide="identity">
      <TitleCard index="02" title={identity.title} variant="split" />
      <div className="dark section">
        <div className="wrap identity__grid">
          {identity.items.map((p) => (
            <Tilt key={p.name} as="a" className="idcard" max={8} style={{ '--accent': p.accent }} data-reveal data-cursor="ver" {...linkProps(`/projeto/${p.name.toLowerCase()}`)}>
              <Sticker tone="pink" rot={6} className="idcard__year">{p.year}</Sticker>
              <div className="idcard__logo">
                <img src={p.logo} alt={`Logo ${p.name}`} loading="lazy" />
              </div>
              <div className="idcard__body">
                <h3>{p.name}</h3>
                {p.text.map((t) => (
                  <p key={t}>{t}</p>
                ))}
                <ul className="tags">
                  {p.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <span className="idcard__cta">
                  Ver projeto <span aria-hidden="true">→</span>
                </span>
              </div>
              <div className="idcard__shine" />
            </Tilt>
          ))}
        </div>
      </div>
    </section>
  )
}
