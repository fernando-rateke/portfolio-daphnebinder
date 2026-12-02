import { useEffect } from 'react'
import { projects } from '../data.js'
import { gl } from '../gl/store.js'
import { linkProps } from '../router.js'
import { Sparkle, Scribble } from './Deco.jsx'

/**
 * Índice de trabalhos: lista tipográfica; ao passar o mouse, uma prévia em
 * WebGL segue o cursor (com inércia e inclinação). No celular, miniaturas.
 */
export default function WorkIndex() {
  const show = (p) => {
    gl.preview.src = p.cover
    gl.preview.visible = true
  }
  const hide = () => (gl.preview.visible = false)
  useEffect(() => hide, [])
  return (
    <section className="windex dark section" id="indice" data-guide="index">
      <div className="wrap">
        <header className="windex__head">
          <p className="eyebrow" data-reveal>Índice</p>
          <h2 className="windex__title" data-split>
            Trabalhos selecionados
          </h2>
          <span className="windex__count" data-reveal>
            ({String(projects.length).padStart(2, '0')})
            <Scribble className="windex__scribble" />
          </span>
          <Sparkle className="windex__spark deco--spin" data-speed="0.3" />
        </header>
        <ol className="windex__list" onPointerLeave={hide}>
          {projects.map((p, i) => (
            <li key={p.slug} data-reveal>
              <a
                className="windex__row"
                data-cursor="ver"
                onPointerEnter={(e) => e.pointerType !== 'touch' && show(p)}
                {...linkProps(`/projeto/${p.slug}`, () =>
                  gl.preview.visible && gl.preview.rect ? { src: p.cover, rect: gl.preview.rect, radius: 18 } : {},
                )}
                onFocus={() => show(p)}
                onBlur={hide}
                style={{ '--accent': p.accent }}
              >
                <span className="windex__n">{String(i + 1).padStart(2, '0')}</span>
                <span className="windex__thumb" aria-hidden="true">
                  <img src={p.cover} alt="" loading="lazy" />
                </span>
                <span className="windex__name">{p.title}</span>
                <span className="windex__cat">{p.kind ?? p.category}</span>
                <span className="windex__year">{p.year}</span>
                <span className="windex__arrow" aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
