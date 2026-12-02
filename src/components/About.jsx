import { about } from '../data.js'
import { Sparkle, Heart, Flower, Scribble } from './Deco.jsx'

export default function About() {
  return (
    <section className="about section dark" id="sobre" data-guide="about">
      <Flower className="about__flower deco--spin" data-speed="0.35" />
      <Heart className="about__heart deco--float" data-speed="-0.25" />
      <div className="wrap">
        <p className="eyebrow" data-reveal>
          <Sparkle className="eyebrow__spark" /> Sobre
        </p>
        <h2 className="about__lead" data-split>
          {about.lead} {about.text}
        </h2>
        <div className="about__grid">
          {about.stats.map((s, i) => (
            <div className={`stat stat--${i}`} key={s.label} data-reveal>
              <strong data-count={s.value} data-plain={s.plain ? '1' : undefined} data-suffix={s.suffix || ''}>
                {s.value}
                {s.suffix}
              </strong>
              <span>{s.label}</span>
              {i === 1 && <Scribble className="stat__scribble" />}
            </div>
          ))}
        </div>
        <ul className="chips" data-reveal>
          {about.skills.map((s, i) => (
            <li key={s} style={{ '--rot': `${[-3, 2, -1, 3, -2, 1, -3, 2][i % 8]}deg` }}>
              {s}
            </li>
          ))}
        </ul>
        <p className="about__note" data-reveal>
          {about.note}
        </p>
      </div>
    </section>
  )
}
