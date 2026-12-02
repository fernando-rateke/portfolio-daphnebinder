import TitleCard from './TitleCard.jsx'
import { useRef } from 'react'
import GLImage from './GLImage.jsx'
import { Sticker, Arrow } from './Deco.jsx'
import { manu } from '../data.js'
import { go, fromEl } from '../router.js'

export default function Manu() {
  const cover = useRef()
  return (
    <section className="manu" data-guide="manu">
      <TitleCard index="04" title={manu.title} years={manu.years} variant="split" reverse />
      <div className="dark section">
        <div className="wrap manu__grid">
          <div className="manu__coverwrap">
            <GLImage
              ref={cover}
              as="button"
              className="manu__cover"
              src={manu.cover}
              alt="Colagem de posts de social media para Manu Vieira"
              parallax
              data-cursor="ver"
              onClick={() => go('/projeto/manu-vieira', fromEl(cover.current, manu.cover))}
              aria-label="Ver projeto de social media para Manu Vieira"
            />
            <Sticker tone="pink" rot={-7} className="manu__sticker">
              ✦ 2021 — 2023
            </Sticker>
            <p className="manu__hint" aria-hidden="true">
              <Arrow className="manu__hint-arrow" flip />
              <span>ver o projeto</span>
            </p>
          </div>
          <div className="manu__text">
            <p className="eyebrow" data-reveal>{manu.role}</p>
            <p className="manu__intro" data-reveal>{manu.intro}</p>
            <ol className="manu__list">
              {manu.list.map((l, i) => (
                <li key={l} data-reveal>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {l}
                </li>
              ))}
            </ol>
            <img className="manu__logos" src={manu.logos} alt="Escola do Legislativo, Floripa 5G, Frente Parlamentar de Desenvolvimento Econômico" loading="lazy" data-reveal />
          </div>
        </div>
      </div>
    </section>
  )
}
