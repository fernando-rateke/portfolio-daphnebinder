import { lazy, useEffect, useRef, useState } from 'react'
import LazyCanvas from './LazyCanvas.jsx'
import Badge from './Badge.jsx'
import Totoro from './Totoro.jsx'
import { scrollTo } from './Nav.jsx'
import { enableGyro, needsPermission, isTouch, startTilt, tilt } from '../fx/tilt.js'
import { sound } from '../fx/sound.js'

const HeroScene = lazy(() => import('../three/HeroScene.jsx'))

export default function Hero() {
  const hero = useRef()
  const [askGyro, setAskGyro] = useState(false)
  const [gyroHint, setGyroHint] = useState(false)

  useEffect(() => {
    startTilt()
    if (!isTouch()) return
    if (needsPermission()) setAskGyro(true)
    // Android: o giroscópio liga sozinho; mostra a dica quando começar a mexer
    const t = setInterval(() => {
      if (tilt.source === 'gyro') {
        setGyroHint(true)
        clearInterval(t)
        setTimeout(() => setGyroHint(false), 4200)
      }
    }, 500)
    return () => clearInterval(t)
  }, [])

  const activate = async () => {
    const ok = await enableGyro()
    setAskGyro(false)
    if (ok) {
      sound.plim()
      setGyroHint(true)
      setTimeout(() => setGyroHint(false), 4200)
    }
  }

  return (
    <section className="hero" id="top" ref={hero}>
      {/* selo gigante em tom sobre tom, como na capa do portfólio */}
      <Badge size="min(64vw, 780px)" className="hero__ghost" color="rgba(122, 63, 116, 0.075)">
        <Totoro body="rgba(122, 63, 116, 0.065)" className="hero__ghost-totoro" />
      </Badge>
      {/* onde o selo 3D fica (a cena lê este retângulo) */}
      <div className="hero__stage" aria-hidden="true">
        <span className="hero__hint">psiu… clique no selo ✦</span>
      </div>
      <div className="hero__content">
        <p className="eyebrow" data-hero>Portfólio · 2015 — {new Date().getFullYear()}</p>
        {/* o título vira letras 3D infladas; o texto continua aqui para leitores de tela */}
        <h1 className="hero__title">
          <span>Daphne</span>
          <span>Binder</span>
        </h1>
        <p className="hero__sub" data-hero>
          Designer gráfica e de interfaces. Twitch graphics, identidade visual, mídia kits, social media e UI/UX.
        </p>
        <div className="hero__actions" data-hero>
          <a href="#trabalhos" className="btn btn--dark" onClick={(e) => (e.preventDefault(), scrollTo('#trabalhos', e))}>
            Ver trabalhos
          </a>
          <a href="#contato" className="btn btn--ghost" onClick={(e) => (e.preventDefault(), scrollTo('#contato', e))}>
            Contato
          </a>
        </div>
      </div>
      <LazyCanvas
        className="hero__canvas"
        camera={{ position: [0, 0, 9], fov: 35, manual: true }}
        gl={{ antialias: true, alpha: true, stencil: true, powerPreference: 'high-performance' }}
        eventSource={hero}
        eventPrefix="client"
        onCreated={() => hero.current?.classList.add('has-3d')}
      >
        <HeroScene heroRef={hero} />
      </LazyCanvas>
      {askGyro && (
        <button className="holo-btn" onClick={activate}>
          <span aria-hidden="true">✦</span> Ativar holograma
        </button>
      )}
      <p className={`holo-hint${gyroHint ? ' is-on' : ''}`} aria-hidden="true">
        Incline o celular ✦
      </p>
    </section>
  )
}
