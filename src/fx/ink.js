import gsap from 'gsap'
import { sound } from './sound.js'

// "Rosa líquido": rastro de tinta que segue o cursor e uma onda de tinta que cobre
// a tela nas trocas de seção pelo menu. O efeito de tinta (gotas que se fundem)
// é um filtro SVG "goo": desfoque + contraste no canal alfa.

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const NS = 'http://www.w3.org/2000/svg'

function ensureFilter() {
  if (document.getElementById('goo')) return
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('width', '0')
  svg.setAttribute('height', '0')
  svg.style.position = 'absolute'
  svg.innerHTML = `<defs>
    <filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/></filter>
    <filter id="goo-big"><feGaussianBlur in="SourceGraphic" stdDeviation="22" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -10"/></filter>
  </defs>`
  document.body.appendChild(svg)
}

/** Rastro de tinta rosa atrás do cursor (só com mouse). */
export function startInkTrail() {
  if (!window.matchMedia('(pointer: fine)').matches || reduced()) return () => {}
  ensureFilter()
  const c = document.createElement('canvas')
  c.className = 'inktrail'
  document.body.appendChild(c)
  const g = c.getContext('2d')
  const S = 0.5 // meia resolução (o filtro fica mais leve)
  const resize = () => {
    c.width = innerWidth * S
    c.height = innerHeight * S
  }
  resize()
  window.addEventListener('resize', resize)
  const blobs = []
  let lx = 0
  let ly = 0
  const move = (e) => {
    const dx = e.clientX - lx
    const dy = e.clientY - ly
    const v = Math.min(60, Math.hypot(dx, dy))
    lx = e.clientX
    ly = e.clientY
    if (v < 1) return
    blobs.push({ x: lx, y: ly, r: 8 + v * 0.45, life: 1, vy: 0 })
    if (blobs.length > 80) blobs.shift()
  }
  window.addEventListener('pointermove', move, { passive: true })
  let raf
  const loop = () => {
    g.clearRect(0, 0, c.width, c.height)
    g.fillStyle = '#f39be9'
    for (let i = blobs.length - 1; i >= 0; i--) {
      const b = blobs[i]
      b.life -= 0.022
      // a tinta escorre um pouquinho
      b.vy += 0.04
      b.y += b.vy
      if (b.life <= 0) {
        blobs.splice(i, 1)
        continue
      }
      g.beginPath()
      g.arc(b.x * S, b.y * S, b.r * S * b.life, 0, Math.PI * 2)
      g.fill()
    }
    raf = requestAnimationFrame(loop)
  }
  raf = requestAnimationFrame(loop)
  return () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('pointermove', move)
    window.removeEventListener('resize', resize)
    c.remove()
  }
}

/**
 * Onda de tinta: gotas rosas crescem e se fundem até cobrir a tela, chama `mid`
 * (ex.: pular para outra seção) e depois a tinta escorre para baixo e some.
 */
export function inkWipe(mid, origin) {
  if (reduced()) {
    mid()
    return
  }
  ensureFilter()
  const el = document.createElement('div')
  el.className = 'inkwipe'
  const W = innerWidth
  const H = innerHeight
  const ox = origin?.x ?? W / 2
  const oy = origin?.y ?? 0
  const max = Math.hypot(W, H)
  const n = 9
  const drops = []
  for (let i = 0; i < n; i++) {
    const d = document.createElement('span')
    const x = i === 0 ? ox : Math.random() * W
    const y = i === 0 ? oy : Math.random() * H * 0.6
    d.style.left = x + 'px'
    d.style.top = y + 'px'
    el.appendChild(d)
    drops.push(d)
  }
  document.body.appendChild(el)
  sound.whoosh()
  const tl = gsap.timeline({ onComplete: () => el.remove() })
  tl.fromTo(drops, { scale: 0 }, { scale: (i) => (i === 0 ? max / 50 : max / 90 + Math.random() * 4), duration: 0.75, ease: 'power2.in', stagger: 0.04 })
    .add(() => mid())
    .to({}, { duration: 0.12 })
    .to(el, { yPercent: 110, duration: 0.85, ease: 'power3.in' })
}
