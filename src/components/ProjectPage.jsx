import { lazy, useRef } from 'react'
import { projects, projectBySlug } from '../data.js'
import { linkProps, fromEl } from '../router.js'
import { useLightbox } from './Lightbox.jsx'
import GLImage, { useGLOn } from './GLImage.jsx'
import LazyCanvas from './LazyCanvas.jsx'
import Marquee from './Marquee.jsx'
import { Sparkle, Star, Heart, Arrow, Sticker, Squiggle } from './Deco.jsx'

const PhonesScene = lazy(() => import('../three/PhonesScene.jsx'))

/** Capa do projeto: imagem WebGL (recebe a transição), logo sobre a cor ou celulares 3D. */
function Cover({ p, onOpen }) {
  if (p.coverFit === 'logo')
    return (
      <div className="pcover pcover--logo" style={{ '--accent': p.accent }}>
        <img src={p.cover} alt={`Logo ${p.title}`} />
        <Sparkle className="pcover__spark deco--spin" />
      </div>
    )
  if (p.phones)
    return (
      <div className="pcover pcover--phones">
        <LazyCanvas className="pcover__canvas" camera={{ position: [0, 0, 5.6], fov: 40 }}>
          <PhonesScene screens={p.gallery.map((g) => g.src)} projectId={p.slug} onOpen={onOpen} />
        </LazyCanvas>
      </div>
    )
  return (
    <GLImage
      as="button"
      className="pcover pcover--img"
      src={p.cover}
      alt={`${p.title}: imagem principal`}
      hero
      eager
      posY={0}
      style={{ aspectRatio: p.aspect }}
      onClick={() => onOpen(0)}
      data-cursor="ampliar"
    />
  )
}

export default function ProjectPage({ slug }) {
  const p = projectBySlug[slug]
  const open = useLightbox()
  const nextThumb = useRef()
  const glOn = useGLOn()
  if (!p) {
    return (
      <section className="pnotfound dark" data-guide="project">
        <h1>Projeto não encontrado</h1>
        <a className="btn btn--pink" {...linkProps('/#indice')}>
          Ver todos os trabalhos
        </a>
      </section>
    )
  }
  const i = projects.indexOf(p)
  const next = projects[(i + 1) % projects.length]
  const images = (p.gallery.length ? p.gallery : [{ src: p.cover, caption: p.title }]).map((g) => ({ src: g.src, title: `${p.title} — ${g.caption}` }))
  const openAt = (k) => open(images, k)
  const wide = p.aspect > 1.3
  const nextShared = next.coverFit !== 'logo' && !next.phones

  return (
    <article className="project" style={{ '--accent': p.accent }}>
      <header className={`phero${wide ? ' phero--wide' : ''}`} data-guide="project">
        <div className="wrap phero__grid">
          <div className="phero__text">
            <a className="pback" {...linkProps('/#indice')} data-hero>
              <span aria-hidden="true">←</span> Todos os trabalhos
            </a>
            <p className="phero__index" data-hero>
              <span>{String(i + 1).padStart(2, '0')}</span>/{String(projects.length).padStart(2, '0')}
            </p>
            <h1 className="phero__title" data-split>
              {p.title}
            </h1>
            <Sticker tone="pink" rot={-5} className="phero__sticker" data-hero>
              ✦ {p.kind ?? p.category}
            </Sticker>
            <dl className="spec" data-hero>
              <div>
                <dt>Categoria</dt>
                <dd>{p.category}</dd>
              </div>
              <div>
                <dt>Ano</dt>
                <dd>{p.year}</dd>
              </div>
              <div className="spec__scope">
                <dt>Escopo</dt>
                <dd>
                  <ul className="tags">
                    {p.scope.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </div>
          <div className="phero__cover">
            <Cover p={p} onOpen={openAt} />
            <Star className="phero__star deco--spin" data-speed="0.25" />
          </div>
        </div>
      </header>

      <Marquee items={[p.title, p.category, p.year]} tone="ink" />

      <section className="pbody dark section">
        <div className="wrap pbody__grid">
          <p className="eyebrow" data-reveal>
            Sobre o projeto
          </p>
          <div>
            <p className="pbody__lead" data-split>
              {p.lead}
            </p>
            {p.text.map((t) => (
              <p key={t} className="pbody__p" data-reveal>
                {t}
              </p>
            ))}
            {p.list && (
              <ol className="manu__list pbody__list">
                {p.list.map((l, k) => (
                  <li key={l} data-reveal>
                    <span>{String(k + 1).padStart(2, '0')}</span>
                    {l}
                  </li>
                ))}
              </ol>
            )}
            <Squiggle className="pbody__squiggle" data-reveal />
          </div>
        </div>

        {p.gallery.length > 0 && (
          <div className={`wrap gallery gallery--${p.galleryKind ?? 'grid'}`}>
            {p.gallery.map((g, k) => (
              <figure key={g.src} className="gallery__item">
                <GLImage as="button" src={g.src} alt={`${p.title} — ${g.caption}`} className="gallery__img" onClick={() => openAt(k)} data-cursor="ampliar" />
                <figcaption>
                  <span>{String(k + 1).padStart(2, '0')}</span> {g.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
        <p className="wrap pbody__note" data-reveal>
          Mais trabalhos podem ser apresentados durante uma eventual reunião.{' '}
          <a {...linkProps('/#contato')}>Vamos conversar →</a>
        </p>
      </section>

      <a
        className="pnext"
        data-guide="next"
        data-cursor="próximo"
        {...linkProps(`/projeto/${next.slug}`, () => (nextShared && glOn ? fromEl(nextThumb.current, next.cover) : {}))}
      >
        <div className="wrap pnext__inner">
          <p className="eyebrow">Próximo projeto</p>
          <div className="pnext__row">
            <h2 className="pnext__title">{next.title}</h2>
            <span className="pnext__spot" data-guide-spot aria-hidden="true" />
          </div>
          <div className="pnext__meta">
            <span>{next.kind ?? next.category}</span>
            <Arrow className="pnext__arrow" />
          </div>
          <Heart className="pnext__heart deco--float" />
        </div>
        {nextShared ? (
          <GLImage ref={nextThumb} src={next.cover} className="pnext__thumb" posY={0} noHover style={{ aspectRatio: next.aspect }} />
        ) : (
          <span className="pnext__thumb pnext__thumb--plain" style={{ '--accent': next.accent }}>
            <img src={next.cover} alt="" loading="lazy" />
          </span>
        )}
      </a>
    </article>
  )
}

