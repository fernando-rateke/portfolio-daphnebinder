import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { gl } from './store.js'
import { imageVertex, imageFragment } from './shaders.js'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// cache de texturas por URL
const cache = new Map()
const loader = new THREE.TextureLoader()
export function loadTexture(src, renderer) {
  if (!cache.has(src)) {
    cache.set(
      src,
      new Promise((res, rej) =>
        loader.load(
          src,
          (t) => {
            t.colorSpace = THREE.SRGBColorSpace
            t.anisotropy = Math.min(8, renderer?.capabilities?.getMaxAnisotropy?.() ?? 4)
            t.minFilter = THREE.LinearMipmapLinearFilter
            res(t)
          },
          undefined,
          rej,
        ),
      ),
    )
  }
  return cache.get(src)
}

export function makeImageMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: imageVertex,
    fragmentShader: imageFragment,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTex: { value: null },
      uSize: { value: new THREE.Vector2(1, 1) },
      uImg: { value: new THREE.Vector2(1, 1) },
      uRadius: { value: 0 },
      uHover: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uVel: { value: 0 },
      uReveal: { value: 0 },
      uAlpha: { value: 1 },
      uTime: { value: 0 },
      uPosY: { value: 0.5 },
      uZoom: { value: 0 },
      uShift: { value: 0 },
    },
  })
}

export const planeGeometry = new THREE.PlaneGeometry(1, 1, 24, 24)
const easeOutExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x))
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))

/** Velocidade da rolagem suavizada (px por quadro, aprox.). */
export const scroll = { vel: 0 }

/** Imagem do DOM espelhada no WebGL: segue o retângulo do elemento a cada quadro. */
export default function ImagePlane({ entry }) {
  const { el, src, opts } = entry
  const mesh = useRef()
  const renderer = useThree((s) => s.gl)
  const mat = useMemo(makeImageMaterial, [])
  const st = useRef({ ready: false, reveal: 0, hover: 0, seen: false, alpha: 1, fly: null, radius: null })

  useEffect(() => {
    let alive = true
    loadTexture(src, renderer).then((t) => {
      if (!alive) return
      mat.uniforms.uTex.value = t
      mat.uniforms.uImg.value.set(t.image.width, t.image.height)
      mat.uniforms.uPosY.value = opts.posY ?? 0.5
      st.current.ready = true
      el.classList.add('is-gl')
    })
    return () => {
      alive = false
      el.classList.remove('is-gl')
      mat.dispose()
    }
  }, [src, el, mat, renderer, opts.posY])

  useFrame((state, dt) => {
    const m = mesh.current
    const s = st.current
    if (!m) return
    if (!s.ready || !el.isConnected) {
      m.visible = false
      return
    }
    const vw = state.size.width
    const vh = state.size.height
    let r = el.getBoundingClientRect()
    if (r.width < 2 || r.bottom < -vh * 0.5 || r.top > vh * 1.5) {
      m.visible = false
      return
    }
    m.visible = true
    if (s.radius === null) s.radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0
    const rm = reduced()

    // transição entre páginas: esta imagem "voa" do card clicado até aqui
    const tr = gl.transition
    if (!s.fly && tr && !tr.claimed && tr.src === src && opts.hero) {
      tr.claimed = true
      s.fly = { from: tr.rect, t: 0, radius: tr.radius ?? s.radius }
      s.seen = true
      s.reveal = 1
    }
    let left = r.left
    let top = r.top
    let w = r.width
    let h = r.height
    let radius = s.radius
    let lift = 0
    if (s.fly) {
      s.fly.t = Math.min(1, s.fly.t + dt / (rm ? 0.01 : 1.15))
      const e = easeOutExpo(s.fly.t)
      const f = s.fly.from
      left = f.left + (left - f.left) * e
      top = f.top + (top - f.top) * e
      w = f.width + (w - f.width) * e
      h = f.height + (h - f.height) * e
      radius = s.fly.radius + (radius - s.fly.radius) * e
      lift = Math.sin(Math.PI * e) * 60
      if (s.fly.t >= 1) {
        s.fly = null
        if (gl.transition?.claimed) gl.transition = null
      }
    }

    // revelação na primeira vez que entra na tela
    if (!s.seen && r.top < vh * 0.94 && r.bottom > 0) s.seen = true
    if (s.seen) s.reveal = rm ? 1 : Math.min(1, s.reveal + dt / 1.3)

    // hover pelo retângulo (o DOM continua recebendo os eventos)
    const mx = gl.mouse.x
    const my = gl.mouse.y
    const inside = mx >= r.left && mx <= r.right && my >= r.top && my <= r.bottom && !opts.noHover
    s.hover = damp(s.hover, inside && !rm ? 1 : 0, 6, dt)
    const u = mat.uniforms
    if (inside) u.uMouse.value.set((mx - r.left) / r.width, 1 - (my - r.top) / r.height)

    // coverflow (mídia kits): o GSAP calcula a distância do centro em el.__cf
    let alpha = 1
    let rotY = 0
    let z = lift
    if (opts.coverflow && typeof el.__cf === 'number') {
      const d = el.__cf
      rotY = -d * 0.42
      z -= Math.abs(d) * 160
      alpha = 1 - Math.abs(d) * 0.4
    }
    // saindo da página: tudo some, menos a imagem que vai voar
    const keep = gl.transition && gl.transition.src === src
    s.alpha = damp(s.alpha, gl.leaving && !keep ? 0 : 1, 10, dt)
    alpha *= s.alpha

    m.position.set(left + w / 2 - vw / 2, vh / 2 - (top + h / 2), z)
    m.scale.set(w, h, 1)
    // inclinação leve na direção do mouse
    const hx = u.uMouse.value.x - 0.5
    const hy = u.uMouse.value.y - 0.5
    m.rotation.set(-hy * 0.14 * s.hover, rotY + hx * 0.18 * s.hover, 0)

    u.uSize.value.set(w, h)
    u.uRadius.value = radius
    u.uHover.value = s.hover
    u.uVel.value = rm ? 0 : scroll.vel
    u.uReveal.value = s.reveal
    u.uAlpha.value = alpha
    u.uTime.value = state.clock.elapsedTime
    if (opts.parallax) {
      const c = (r.top + r.height / 2 - vh / 2) / vh
      u.uZoom.value = 0.12
      u.uShift.value = rm ? 0 : THREE.MathUtils.clamp(c, -1, 1) * 0.05
    }
  })

  return <mesh ref={mesh} geometry={planeGeometry} material={mat} visible={false} />
}
