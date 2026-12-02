import { Sparkle, Star, Heart, Flower, Sticker } from './Deco.jsx'

/**
 * Divisores entre as seções, em três variações para o ritmo não ficar repetitivo:
 * - marquee: o título corre na horizontal conforme a rolagem (preenchido / vazado)
 * - split:   número gigante vazado + título, sobre o fundo escuro
 * - pill:    uma pílula rosa que se abre até ocupar a largura toda
 */
export default function TitleCard({ title, years, index, variant = 'pill', reverse = false, id }) {
  if (variant === 'marquee') {
    const row = Array.from({ length: 4 })
    return (
      <div className="titlecard titlecard--marquee" id={id}>
        <h2 className="sr-only">{title}</h2>
        <div className="tcm__row" data-tc-row={reverse ? '-1' : '1'} aria-hidden="true">
          {row.map((_, i) => (
            <span key={i} className={i % 2 ? 'is-outline' : ''}>
              {title}
              <Sparkle className="tcm__spark" />
            </span>
          ))}
        </div>
        <div className="wrap tcm__meta">
          {index && <span className="titlecard__index">{index}</span>}
          {years && <Sticker tone="ink" rot={3}>{years}</Sticker>}
          <Heart className="tcm__heart deco--float" />
        </div>
      </div>
    )
  }
  if (variant === 'split') {
    return (
      <div className={`titlecard titlecard--split dark${reverse ? ' is-rev' : ''}`} id={id}>
        <div className="wrap tcs__grid">
          <span className="tcs__index" aria-hidden="true" data-speed="-0.15">
            {index}
          </span>
          <div className="tcs__text">
            <h2 className="tcs__title" data-split>
              {title}
            </h2>
            {years && <p className="titlecard__years" data-reveal>{years}</p>}
          </div>
          <Flower className="tcs__flower deco--spin" data-speed="0.35" />
          <Star className="tcs__star" data-speed="0.6" />
        </div>
      </div>
    )
  }
  return (
    <div className="titlecard titlecard--pill" id={id}>
      <div className="tcp__pill" data-tc-pill>
        <div className="wrap titlecard__inner">
          {index && <span className="titlecard__index" data-reveal>{index}</span>}
          <h2 className="titlecard__title" data-split>
            {title}
          </h2>
          {years && <p className="titlecard__years" data-reveal>{years}</p>}
          <Sparkle className="tcp__spark tcp__spark--1 deco--spin" />
          <Sparkle className="tcp__spark tcp__spark--2" data-speed="0.5" />
        </div>
      </div>
    </div>
  )
}
