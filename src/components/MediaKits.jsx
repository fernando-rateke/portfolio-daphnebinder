import TitleCard from './TitleCard.jsx'
import { useLightbox } from './Lightbox.jsx'
import GLImage from './GLImage.jsx'
import { mediaKits } from '../data.js'
import { linkProps } from '../router.js'

export default function MediaKits() {
  const open = useLightbox()
  return (
    <section className="kits" data-guide="kits">
      <TitleCard index="03" title={mediaKits.title} variant="pill" />
      <div className="kits__pin dark">
        <div className="wrap kits__head">
          <p data-reveal>{mediaKits.text}</p>
          <div className="kits__actions">
            <span className="kits__hint" aria-hidden="true">role →</span>
            <a className="btn btn--pink" {...linkProps('/projeto/midia-kits')}>
              Ver todos
            </a>
          </div>
        </div>
        <div className="kits__viewport">
          <div className="kits__track">
            {mediaKits.items.map((k, i) => (
              <button
                key={k.name}
                className="kit"
                data-cursor="abrir"
                onClick={() => open(k.images.map((src, j) => ({ src, title: `Mídia kit — ${k.name}` })), 0)}
                aria-label={`Abrir mídia kit ${k.name}`}
              >
                <GLImage className="kit__img" src={k.images[0]} posY={0} coverflow />
                <div className="kit__meta">
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <strong>{k.name}</strong>
                  {k.images.length > 1 && <span className="kit__more">+{k.images.length - 1} páginas</span>}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
