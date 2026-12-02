import Badge from './Badge.jsx'

/** Gotas de tinta rosa escorrendo da borda de baixo do cartão. */
function Drips() {
  return (
    <svg className="drips" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true">
      <path
        fill="var(--pink)"
        d="M0 0 H1200 V18 C1180 18 1176 46 1160 46 C1144 46 1142 20 1120 20 C1090 20 1092 64 1068 64 C1046 64 1046 22 1010 22 C980 22 978 38 950 38 C926 38 930 18 890 18 C860 18 858 76 832 76 C808 76 806 24 770 24 C738 24 740 42 712 42 C690 42 690 20 650 20 C624 20 622 56 598 56 C576 56 574 22 540 22 C510 22 508 34 484 34 C462 34 462 18 420 18 C392 18 390 70 364 70 C340 70 338 24 300 24 C272 24 270 44 244 44 C222 44 220 20 180 20 C152 20 150 52 126 52 C104 52 102 22 66 22 C40 22 40 34 20 34 C8 34 4 18 0 18 Z"
      />
    </svg>
  )
}

/** Gotas que pingam das pontas mais compridas da tinta. */
const DROPS = [
  { x: 70.4, y: 74, d: 0 },
  { x: 31.4, y: 68, d: 1.3 },
  { x: 89, y: 58, d: 2.1 },
  { x: 50.8, y: 50, d: 0.7 },
]

/**
 * Cartão de título rosa, como os divisores do portfólio original.
 * Ao chegar nele, o capítulo "se abre" por dentro do selo da Daphne (um círculo
 * que cresce com o anel do selo girando na borda) e a tinta rosa escorre embaixo.
 */
export default function TitleCard({ title, years, index, id }) {
  return (
    <div className="portal" id={id}>
      <div className="titlecard" data-portal>
        <div className="wrap titlecard__inner">
          {index && <span className="titlecard__index" data-reveal>{index}</span>}
          <h2 className="titlecard__title" data-split>
            {title}
          </h2>
          {years && <p className="titlecard__years" data-reveal>{years}</p>}
        </div>
      </div>
      <Badge size={200} className="portal__ring" color="#f3cef0" />
      <Drips />
      {DROPS.map((d, i) => (
        <span key={i} className="drop" style={{ left: `${d.x}%`, top: `calc(100% + ${d.y * 0.78}px)`, '--d': `${d.d}s` }} aria-hidden="true" />
      ))}
    </div>
  )
}
