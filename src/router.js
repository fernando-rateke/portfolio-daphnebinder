import { useSyncExternalStore } from 'react'
import { gl } from './gl/store.js'

// Roteador mínimo (History API) com transições:
// - com imagem (src + rect): a página some, a imagem clicada fica e "voa" até a capa
//   da página nova (ver ImagePlane, opção `hero`);
// - sem imagem: uma cortina rosa com o Totoro cobre a troca.

const subs = new Set()
let path = location.pathname
let busy = false

export const useRoute = () =>
  useSyncExternalStore(
    (cb) => (subs.add(cb), () => subs.delete(cb)),
    () => path,
  )

export function parseRoute(p) {
  const m = p.match(/^\/projeto\/([\w-]+)\/?$/)
  return m ? { name: 'project', slug: m[1] } : { name: 'home' }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const root = () => document.documentElement

function jumpTop() {
  window.__lenis?.scrollTo(0, { immediate: true, force: true })
  window.scrollTo(0, 0)
}

function scrollToHash(hash) {
  const el = hash && document.querySelector(hash)
  if (!el) return
  const y = el.getBoundingClientRect().top + window.scrollY
  window.__lenis?.scrollTo(y, { immediate: true, force: true })
  window.scrollTo(0, y)
}

function swap(to, push) {
  // a prévia do índice some na hora (a imagem dela já virou a capa da página nova)
  gl.preview.visible = false
  gl.preview.snap = true
  if (push) history.pushState({}, '', to)
  path = location.pathname
  subs.forEach((s) => s())
}

/**
 * Navega para `to` ("/projeto/iheal", "/", "/#contato").
 * @param opts.src    imagem que faz a transição compartilhada
 * @param opts.rect   retângulo de origem dessa imagem na tela
 * @param opts.radius raio dos cantos de origem (px)
 */
export async function go(to, { src, rect, radius, push = true } = {}) {
  const [pathname, h] = to.split('#')
  const hash = h ? `#${h}` : ''
  const target = pathname || '/'
  if (target === path) {
    if (hash) window.__lenis ? window.__lenis.scrollTo(hash, { duration: 1.4 }) : scrollToHash(hash)
    else window.__lenis ? window.__lenis.scrollTo(0, { duration: 1.2 }) : jumpTop()
    return
  }
  if (busy) return
  busy = true
  const rm = reduced()
  const shared = !rm && gl.on && src && rect

  if (shared) {
    gl.transition = { src, rect, radius }
    gl.leaving = true
    root().classList.add('is-leaving')
    await wait(520)
    jumpTop()
    swap(target + hash, push)
    gl.leaving = false
    await wait(60)
    if (hash) scrollToHash(hash)
    root().classList.remove('is-leaving')
  } else {
    root().classList.add('curtain-in')
    await wait(rm ? 0 : 700)
    gl.transition = null
    jumpTop()
    swap(target + hash, push)
    await wait(80)
    if (hash) scrollToHash(hash)
    root().classList.remove('curtain-in')
    root().classList.add('curtain-out')
    await wait(rm ? 0 : 800)
    root().classList.remove('curtain-out')
  }
  busy = false
}

window.addEventListener('popstate', () => {
  if (location.pathname === path) return
  go(location.pathname + location.hash, { push: false })
})

/** Props para um <a> que navega sem recarregar. */
export const linkProps = (to, getOpts) => ({
  href: to,
  onClick: (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return
    e.preventDefault()
    go(to, getOpts?.(e) ?? {})
  },
})

/** Retângulo e raio de um elemento, para começar a transição dele. */
export function fromEl(el, src) {
  if (!el) return {}
  const r = el.getBoundingClientRect()
  return {
    src,
    rect: { left: r.left, top: r.top, width: r.width, height: r.height },
    radius: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0,
  }
}
