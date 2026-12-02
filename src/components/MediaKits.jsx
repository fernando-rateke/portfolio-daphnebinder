import { lazy, useCallback, useEffect, useState } from 'react'
import TitleCard from './TitleCard.jsx'
import Tilt from './Tilt.jsx'
import LazyCanvas from './LazyCanvas.jsx'
import { mediaKits } from '../data.js'

const KitBook = lazy(() => import('../three/KitBook.jsx'))

/** Visualizador: o kit vira uma revista 3D e as páginas viram com curvatura de papel. */
function KitViewer({ kit, onClose }) {
  const [page, setPage] = useState(0)
  const [leaves, setLeaves] = useState(1)
  const onPages = useCallback((n) => setLeaves(n), [])
  const go = useCallback((d) => setPage((p) => Math.max(0, Math.min(leaves, p + d))), [leaves])
  useEffect(() => {
    window.__lenis?.stop()
    const key = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('keydown', key)
      window.__lenis?.start()
    }
  }, [go, onClose])
  return (
    <div className="kitview" role="dialog" aria-modal="true" aria-label={`Mídia kit ${kit.name}`}>
      <div className="kitview__top">
        <span>Mídia kit</span>
        <strong>{kit.name}</strong>
        <button className="kitview__close" onClick={onClose} aria-label="Fechar">×</button>
      </div>
      <div className="kitview__stage">
        <LazyCanvas className="kitview__canvas" camera={{ position: [0, 0, 7.2], fov: 38 }}>
          <KitBook kit={kit} page={page} onPages={onPages} />
        </LazyCanvas>
        <button className="kitview__half kitview__half--prev" aria-label="Página anterior" onClick={() => go(-1)} data-cursor="voltar" />
        <button className="kitview__half kitview__half--next" aria-label="Próxima página" onClick={() => go(1)} data-cursor="virar" />
      </div>
      <div className="kitview__bottom">
        <button className="round" onClick={() => go(-1)} disabled={page === 0} aria-label="Página anterior">←</button>
        <span>
          {page === 0 ? 'capa' : page >= leaves ? 'fim' : `folha ${page} de ${leaves}`}
        </span>
        <button className="round" onClick={() => go(1)} disabled={page >= leaves} aria-label="Próxima página">→</button>
      </div>
    </div>
  )
}

export default function MediaKits() {
  const [kit, setKit] = useState(null)
  return (
    <section className="kits">
      <TitleCard index="03" title={mediaKits.title} />
      <div className="kits__pin dark">
        <div className="wrap kits__head">
          <p data-reveal>{mediaKits.text}</p>
          <span className="kits__hint" aria-hidden="true">role →</span>
        </div>
        <div className="kits__viewport">
          <div className="kits__track">
            {mediaKits.items.map((k, i) => (
              <Tilt
                as="button"
                key={k.name}
                className="kit"
                max={12}
                data-cursor="abrir"
                onClick={() => setKit(k)}
                aria-label={`Abrir mídia kit ${k.name}`}
              >
                <div className="kit__img">
                  <img src={k.images[0]} alt="" loading="lazy" />
                  {k.images.length > 1 && <span className="kit__more">+{k.images.length - 1}</span>}
                </div>
                {/* o streamer (ou o logo) "descola" do card e sai da moldura */}
                {k.pop && <img className="kit__pop" src={k.pop} alt="" loading="lazy" aria-hidden="true" />}
                <div className="kit__meta">
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <strong>{k.name}</strong>
                </div>
              </Tilt>
            ))}
          </div>
        </div>
      </div>
      {kit && <KitViewer kit={kit} onClose={() => setKit(null)} />}
    </section>
  )
}
