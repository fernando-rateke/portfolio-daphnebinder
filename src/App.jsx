import { useEffect, useLayoutEffect, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import Intro from './components/Intro.jsx'
import Cover from './components/Cover.jsx'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import About from './components/About.jsx'
import Marquee from './components/Marquee.jsx'
import Twitch from './components/Twitch.jsx'
import Identity from './components/Identity.jsx'
import MediaKits from './components/MediaKits.jsx'
import Manu from './components/Manu.jsx'
import UIUX from './components/UIUX.jsx'
import Contact from './components/Contact.jsx'
import Cursor from './components/Cursor.jsx'
import { LightboxProvider } from './components/Lightbox.jsx'
import { StickerProvider } from './components/Stickers.jsx'
import { startInkTrail } from './fx/ink.js'

gsap.registerPlugin(ScrollTrigger)

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Capa de entrada (com/sem som): uma vez por sessão. ?nointro pula; ?cover força. */
function shouldShowCover() {
  const q = new URLSearchParams(location.search)
  if (q.has('cover')) return true
  if (q.has('nointro')) return false
  try {
    return !sessionStorage.getItem('entered')
  } catch {
    return true
  }
}

const THREE_smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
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

export default function App() {
  const [cover, setCover] = useState(shouldShowCover)
  // o vídeo antigo da intro continua no botão ▶ da navegação (e em /?intro)
  const [video, setVideo] = useState(() => new URLSearchParams(location.search).has('intro'))
  const intro = cover || video

  // rastro de tinta rosa atrás do cursor
  useEffect(() => startInkTrail(), [])

  // Smooth scroll (Lenis) + ScrollTrigger
  useEffect(() => {
    if (reducedMotion()) return
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 })
    window.__lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      window.__lenis = null
    }
  }, [])

  // trava a rolagem durante a intro
  useEffect(() => {
    document.documentElement.classList.toggle('is-locked', intro)
    if (intro) window.__lenis?.stop()
    else window.__lenis?.start()
  }, [intro])

  // Animações de scroll
  useLayoutEffect(() => {
    if (intro) return
    const ctx = gsap.context(() => {
      const rm = reducedMotion()

      // entrada do hero
      // entrada calma: só um respiro, o Totoro é quem "recebe" a visita
      gsap.from('[data-hero]', { y: 16, opacity: 0, duration: 1.4, ease: 'power2.out', stagger: 0.12, delay: 0.5 })

      if (rm) return

      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 50,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%' },
        })
      })

      gsap.utils.toArray('[data-split]').forEach((el) => {
        const words = splitWords(el)
        gsap.from(words, {
          yPercent: 115,
          rotate: 4,
          duration: 1,
          ease: 'expo.out',
          stagger: 0.035,
          scrollTrigger: { trigger: el, start: 'top 85%' },
        })
      })

      // contadores
      gsap.utils.toArray('[data-count]').forEach((el) => {
        const end = Number(el.dataset.count)
        const plain = el.dataset.plain
        const start = plain ? end - 10 : 0
        const o = { v: start }
        gsap.to(o, {
          v: end,
          duration: 1.8,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 90%' },
          onUpdate: () => (el.textContent = Math.round(o.v) + (el.dataset.suffix || '')),
        })
      })

      // cartões de título: texto com leve parallax
      gsap.utils.toArray('.titlecard').forEach((el) => {
        gsap.fromTo(
          el.querySelector('.titlecard__title'),
          { xPercent: -4 },
          { xPercent: 4, ease: 'none', scrollTrigger: { trigger: el, scrub: true } },
        )
      })

      // selo como portal: o cartão se abre num círculo que cresce, com o anel do selo na borda
      gsap.utils.toArray('.portal').forEach((wrap) => {
        const card = wrap.querySelector('[data-portal]')
        const ring = wrap.querySelector('.portal__ring')
        const set = (p) => {
          const w = card.offsetWidth
          const h = card.offsetHeight
          const max = Math.hypot(w, h) / 2 + 40
          const e = p * p * (3 - 2 * p)
          const r = 60 + (max - 60) * e
          card.style.clipPath = `circle(${r}px at 50% 50%)`
          const k = (2 * r + 46) / 200
          ring.style.transform = `translate(-50%, -50%) scale(${k}) rotate(${p * 220}deg)`
          ring.style.opacity = String(1 - THREE_smooth(0.72, 1, p))
        }
        set(0)
        ScrollTrigger.create({
          trigger: wrap,
          start: 'top 92%',
          end: 'top 18%',
          scrub: 0.6,
          onUpdate: (st) => set(st.progress),
          onRefresh: (st) => set(st.progress),
        })
      })

      // parallax da imagem da Manu
      gsap.utils.toArray('[data-parallax]').forEach((el) => {
        gsap.fromTo(el, { yPercent: -6, scale: 1.12 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el.parentElement, scrub: true } })
      })

      // mídia kits: rolagem horizontal fixada (desktop)
      const mm = gsap.matchMedia()
      mm.add('(min-width: 900px)', () => {
        const track = document.querySelector('.kits__track')
        const pin = document.querySelector('.kits__pin')
        if (!track || !pin) return
        const kits = gsap.utils.toArray('.kit')
        const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 80)
        // efeito "coverflow": cada card gira/escurece conforme a distância do centro da tela,
        // então todos se comportam igual, do primeiro ao último
        const coverflow = () => {
          const mid = window.innerWidth / 2
          kits.forEach((k) => {
            const r = k.getBoundingClientRect()
            const d = gsap.utils.clamp(-1, 1, (r.left + r.width / 2 - mid) / (window.innerWidth * 0.6))
            gsap.set(k, {
              rotateY: -d * 22,
              z: -Math.abs(d) * 140,
              opacity: 1 - Math.abs(d) * 0.35,
              transformPerspective: 1400,
            })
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
        return () => gsap.set(kits, { clearProps: 'transform,opacity' })
      })

      // imagens carregando tarde podem mudar alturas
      const refresh = () => ScrollTrigger.refresh()
      window.addEventListener('load', refresh)
      setTimeout(refresh, 1200)
      return () => window.removeEventListener('load', refresh)
    })
    return () => ctx.revert()
  }, [intro])

  const replay = () => {
    window.scrollTo(0, 0)
    window.__lenis?.scrollTo(0, { immediate: true })
    setVideo(true)
  }

  return (
    <LightboxProvider>
      <StickerProvider>
      {cover && <Cover onEnter={() => setCover(false)} />}
      {video && <Intro onDone={() => setVideo(false)} />}
      <Cursor />
      <Nav onReplay={replay} />
      <main>
        <Hero />
        <Marquee items={['Twitch Graphics', 'Identidade Visual', 'Mídia Kits', 'Social Media', 'UI/UX Design']} tone="ink" />
        <About />
        <Twitch />
        <Identity />
        <MediaKits />
        <Manu />
        <UIUX />
        <Marquee items={['Vamos conversar', 'daphne.binder@live.com', 'Since 2015']} tone="pink" reverse />
        <Contact />
      </main>
      </StickerProvider>
    </LightboxProvider>
  )
}
