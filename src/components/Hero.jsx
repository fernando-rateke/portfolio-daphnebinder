import Badge from './Badge.jsx'
import Totoro from './Totoro.jsx'
import { Sparkle, Arrow, Sticker, Heart } from './Deco.jsx'
import { go } from '../router.js'

/*
 * O selo, os adesivos 3D e o Totoro são desenhados no palco WebGL global
 * (src/gl/Guide.jsx), presos ao retângulo de [data-gl="hero"]. Sem WebGL,
 * aparece a versão vetorial dentro dele.
 */
export default function Hero() {
  return (
    <section className="hero" id="top" data-guide="hero">
      {/* selo gigante em tom sobre tom, como na capa do portfólio */}
      <Badge size="min(64vw, 780px)" className="hero__ghost" color="rgba(122, 63, 116, 0.075)">
        <Totoro body="rgba(122, 63, 116, 0.065)" className="hero__ghost-totoro" />
      </Badge>
      <div className="hero__stage" data-gl="hero">
        <Badge size="min(38vw, 360px)" className="hero__fallback spin" color="#1a1a1a">
          <Totoro body="#1a1a1a" belly="rgba(255,255,255,0.5)" className="hero__fallback-totoro" />
        </Badge>
        <p className="hero__hint" aria-hidden="true">
          <span>clique no Totoro!</span>
          <Arrow className="hero__hint-arrow" />
        </p>
      </div>
      <div className="hero__content">
        <p className="eyebrow" data-hero>
          Portfólio · 2015 — {new Date().getFullYear()}
        </p>
        <h1 className="hero__title">
          <span>Daphne</span>
          <span>
            Binder<Sparkle className="hero__title-spark deco--spin" />
          </span>
        </h1>
        <div className="hero__stickers" data-hero>
          <Sticker tone="ink" rot={-4}>designer gráfica</Sticker>
          <Sticker tone="white" rot={3}>✦ UI/UX</Sticker>
          <Sticker tone="pink" rot={-2}>since 2015</Sticker>
        </div>
        <p className="hero__sub" data-hero>
          Twitch graphics, identidade visual, mídia kits, social media e interfaces digitais — com personalidade.
        </p>
        <div className="hero__actions" data-hero>
          <a href="#indice" className="btn btn--dark" onClick={(e) => (e.preventDefault(), go('/#indice'))}>
            Ver trabalhos <span aria-hidden="true">↓</span>
          </a>
          <a href="#contato" className="btn btn--ghost" onClick={(e) => (e.preventDefault(), go('/#contato'))}>
            Contato
          </a>
        </div>
      </div>
      <a className="hero__scroll" href="#sobre" onClick={(e) => (e.preventDefault(), go('/#sobre'))} aria-label="Rolar para baixo">
        <Heart className="hero__scroll-heart" />
        <span>role</span>
      </a>
    </section>
  )
}
