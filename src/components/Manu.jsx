import { lazy, useRef } from 'react'
import TitleCard from './TitleCard.jsx'
import LazyCanvas from './LazyCanvas.jsx'
import Tilt from './Tilt.jsx'
import { useLightbox } from './Lightbox.jsx'
import { manu } from '../data.js'

const SpiralScene = lazy(() => import('../three/SpiralScene.jsx'))

/** Mural infinito: os posts numa espiral 3D que gira com a rolagem (e com o arraste). */
function Mural() {
  const open = useLightbox()
  const ctrl = useRef({ rot: 0, target: 0, dragging: false, moved: 0, x: 0 })
  const images = manu.posts.map((src, i) => ({ src, title: `Social media — Manu Vieira (${i + 1}/${manu.posts.length})` }))
  const down = (e) => Object.assign(ctrl.current, { dragging: true, moved: 0, x: e.clientX })
  const move = (e) => {
    const c = ctrl.current
    if (!c.dragging) return
    const dx = e.clientX - c.x
    c.x = e.clientX
    c.moved += Math.abs(dx)
    c.target += dx * 0.006
  }
  const up = () => (ctrl.current.dragging = false)
  return (
    <div className="mural" data-cursor="arraste" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up}>
      <div className="wrap mural__head">
        <p className="eyebrow">Mural</p>
        <p className="mural__title">Alguns dos posts — role ou arraste para girar</p>
      </div>
      <LazyCanvas className="mural__canvas" camera={{ position: [0, 0.4, 10.5], fov: 40 }}>
        <SpiralScene posts={manu.posts} ctrl={ctrl} onOpen={(i) => open(images, i)} />
      </LazyCanvas>
    </div>
  )
}

export default function Manu() {
  const open = useLightbox()
  return (
    <section className="manu">
      <TitleCard index="04" title={manu.title} years={manu.years} />
      <div className="dark section">
        <div className="wrap manu__grid">
          <Tilt
            as="button"
            className="manu__cover"
            max={6}
            data-cursor="abrir"
            onClick={() => open([{ src: manu.cover, title: 'Social media — Manu Vieira' }, { src: manu.logos, title: 'Projetos e identidades — Manu Vieira' }])}
            aria-label="Ampliar trabalho de social media para Manu Vieira"
          >
            <img src={manu.cover} alt="Colagem de posts de social media para Manu Vieira" loading="lazy" data-parallax />
            <span className="holo" />
          </Tilt>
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
        <Mural />
      </div>
    </section>
  )
}
