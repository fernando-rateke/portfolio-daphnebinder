import { useEffect, useLayoutEffect, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import Loader from './components/Loader.jsx'
import Intro from './components/Intro.jsx'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import About from './components/About.jsx'
import WorkIndex from './components/WorkIndex.jsx'
import Marquee from './components/Marquee.jsx'
import Twitch from './components/Twitch.jsx'
import Identity from './components/Identity.jsx'
import MediaKits from './components/MediaKits.jsx'
import Manu from './components/Manu.jsx'
import UIUX from './components/UIUX.jsx'
import Contact from './components/Contact.jsx'
import ProjectPage from './components/ProjectPage.jsx'
import Cursor from './components/Cursor.jsx'
import Curtain from './components/Curtain.jsx'
import { LightboxProvider } from './components/Lightbox.jsx'
import Stage from './gl/Stage.jsx'
import { gl, hasWebGL } from './gl/store.js'
import { useRoute, parseRoute } from './router.js'

gsap.registerPlugin(ScrollTrigger)

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const webgl = hasWebGL()

function shouldShowLoader() {
  if (reducedMotion()) return false
  return !new URLSearchParams(location.search).has('nointro')
}

/** Divide o texto de [data-split] em palavras para animar. */
function splitWords(el) {
  if (el.dataset.splitDone) return el.querySelectorAll('.w > span')
  const words = el.textContent.trim().split(/\s+/)
  el.setAttribute('aria-label', el.textContent.trim())
  el.innerHTML = words.map((w) => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ')
  el.dataset.splitDone = '1'
  return el.querySelectorAll('.w > span')
}

function Home() {
  return (
    <>
      <Hero />
      <Marquee items={['Twitch Graphics', 'Identidade Visual', 'Mídia Kits', 'Social Media', 'UI/UX Design']} tone="ink" />
      <About />
      <WorkIndex />
      <Twitch />
      <Identity />
      <MediaKits />
      <Manu />
      <UIUX />
      <Marquee items={['Vamos conversar', 'daphne.binder@live.com', 'Since 2015']} tone="pink" reverse />
    </>
  )
}

export default function App() {
  const [loading, setLoading] = useState(shouldShowLoader)
  const [video, setVideo] = useState(() => new URLSearchParams(location.search).has('intro'))
  const path = useRoute()
  const route = parseRoute(path)

  // o Totoro 3D só "cai" no hero quando a tela de carregamento sai
  useEffect(() => {
    gl.entered = !loading && !video
  }, [loading, video])

  // Smooth scroll (Lenis) + ScrollTrigger
  useEffect(() => {
    history.scrollRestoration = 'manual'
    if (reducedMotion()) return
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 })
    window.__lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    // prioridade: o Lenis roda antes de tudo, o palco WebGL desenha por último
    gsap.ticker.add(tick, false, true)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      window.__lenis = null
    }
  }, [])

  // trava a rolagem durante a carga e o vídeo
  useEffect(() => {
    const locked = loading || video
    document.documentElement.classList.toggle('is-locked', locked)
    if (locked) window.__lenis?.stop()
    else window.__lenis?.start()
  }, [loading, video])

  // Animações de scroll (refeitas a cada página)
  useLayoutEffect(() => {
    if (loading) return
    const ctx = gsap.context(() => {
      // com "reduzir movimento", nada se mexe: tudo já aparece no lugar
      if (reducedMotion()) return

      // entrada do topo da página
      gsap.from('[data-hero]', { y: 40, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.08, delay: 0.2 })
      gsap.from('.hero__title > span', { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.12, delay: 0.1 })
      // adesivos "colam" na tela (anima variáveis CSS para não brigar com a transição do hover)
      gsap.fromTo('.hero__stickers .sticker', { '--s': 0, '--sr': '-30deg' }, { '--s': 1, '--sr': '0deg', duration: 0.9, ease: 'back.out(2.2)', stagger: 0.08, delay: 0.6 })

      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } })
      })

      gsap.utils.toArray('[data-split]').forEach((el) => {
        const words = splitWords(el)
        gsap.from(words, {
          yPercent: 115,
          rotate: 4,
          duration: 1,
          ease: 'expo.out',
          stagger: 0.035,
          scrollTrigger: { trigger: el, start: 'top 88%' },
        })
      })

      // contadores
      gsap.utils.toArray('[data-count]').forEach((el) => {
        const end = Number(el.dataset.count)
        const start = el.dataset.plain ? end - 10 : 0
        const o = { v: start }
        gsap.to(o, {
          v: end,
          duration: 1.8,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 90%' },
          onUpdate: () => (el.textContent = Math.round(o.v) + (el.dataset.suffix || '')),
        })
      })

      // parallax dos elementos gráficos (usa a propriedade `translate`, que soma com rotações em CSS)
      gsap.utils.toArray('[data-speed]').forEach((el) => {
        const sp = Number(el.dataset.speed) || 0
        gsap.fromTo(
          el,
          { '--py': `${sp * 140}px` },
          { '--py': `${-sp * 140}px`, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
      })

      // divisores: título correndo na horizontal
      gsap.utils.toArray('[data-tc-row]').forEach((el) => {
        const dir = Number(el.dataset.tcRow)
        gsap.fromTo(el, { xPercent: dir > 0 ? 0 : -30 }, { xPercent: dir > 0 ? -30 : 0, ease: 'none', scrollTrigger: { trigger: el.parentElement, scrub: true } })
      })
      // divisores: pílula que se abre até a largura toda
      gsap.utils.toArray('[data-tc-pill]').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(6% 16% 6% 16% round 220px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 96%', end: 'top 30%', scrub: true } },
        )
      })

      // mídia kits: rolagem horizontal fixada (desktop)
      const mm = gsap.matchMedia()
      mm.add('(min-width: 900px)', () => {
        const track = document.querySelector('.kits__track')
        const pin = document.querySelector('.kits__pin')
        if (!track || !pin) return
        const kits = gsap.utils.toArray('.kit')
        const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 80)
        // "coverflow": cada card gira conforme a distância do centro da tela.
        // Com WebGL, a imagem gira no palco (lê img.__cf); sem WebGL, gira em CSS.
        const coverflow = () => {
          const mid = window.innerWidth / 2
          kits.forEach((k) => {
            const r = k.getBoundingClientRect()
            const d = gsap.utils.clamp(-1, 1, (r.left + r.width / 2 - mid) / (window.innerWidth * 0.6))
            const img = k.querySelector('.kit__img')
            if (gl.on && img) {
              img.__cf = d
              gsap.set(k.querySelector('.kit__meta'), { opacity: 1 - Math.abs(d) * 0.5 })
            } else {
              gsap.set(k, { rotateY: -d * 22, z: -Math.abs(d) * 140, opacity: 1 - Math.abs(d) * 0.35, transformPerspective: 1400 })
            }
          })
        }
        gsap.to(track, {
          x: () => -dist(),
          ease: 'none',
          onUpdate: coverflow,
          scrollTrigger: {
            trigger: pin,
            start: 'top top',
            end: () => '+=' + dist(),
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onRefresh: coverflow,
          },
        })
        coverflow()
        return () => {
          gsap.set(kits, { clearProps: 'transform,opacity' })
          kits.forEach((k) => {
            const img = k.querySelector('.kit__img')
            if (img) delete img.__cf
          })
        }
      })

      // imagens carregando tarde podem mudar alturas
      const refresh = () => ScrollTrigger.refresh()
      window.addEventListener('load', refresh)
      const t1 = setTimeout(refresh, 600)
      const t2 = setTimeout(refresh, 1800)
      return () => {
        window.removeEventListener('load', refresh)
        clearTimeout(t1)
        clearTimeout(t2)
      }
    })
    return () => ctx.revert()
  }, [loading, path])

  // título da aba por página
  useEffect(() => {
    const base = 'Daphne Binder — Portfólio de Design'
    document.title = route.name === 'project' ? `${route.slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())} — Daphne Binder` : base
  }, [route.name, route.slug])

  const replay = () => setVideo(true)

  return (
    <LightboxProvider>
      {loading && <Loader onDone={() => setLoading(false)} />}
      {video && <Intro onDone={() => setVideo(false)} />}
      {webgl && <Stage />}
      {webgl && <div id="guide-bubble" className="guide-bubble" aria-hidden="true" />}
      <Curtain />
      <Cursor />
      <Nav onReplay={replay} />
      <main key={path}>
        {route.name === 'project' ? <ProjectPage slug={route.slug} /> : <Home />}
        <Contact />
      </main>
      <div className="grain" aria-hidden="true" />
    </LightboxProvider>
  )
}
