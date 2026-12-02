import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'
import TotoroBadge from '../three/TotoroBadge.jsx'
import Totoro3D from '../three/Totoro3D.jsx'
import Puffy, { puffyMaterials } from '../three/Puffy.jsx'
import { gl } from './store.js'
import { guideLines } from '../data.js'

/*
 * O Totoro é o fio condutor do site.
 * - No hero ele fica na frente do selo da Daphne, como no logo.
 * - Conforme a página rola, ele pula de seção em seção: espia do canto da tela,
 *   senta ao lado do carrossel, acena no contato. Clique nele para ele pular.
 * Cada seção diz como ele se comporta com data-guide="nome" (ver SPOTS);
 * um elemento [data-guide-spot] dentro da seção é o lugar onde ele senta.
 */
const SPOTS = {
  hero: { mode: 'hero' },
  about: { mode: 'peek', side: 'right' },
  index: { mode: 'peek', side: 'left' },
  twitch: { mode: 'spot', side: 'right' },
  identity: { mode: 'peek', side: 'left' },
  kits: { mode: 'peek', side: 'right' },
  manu: { mode: 'peek', side: 'left' },
  uiux: { mode: 'peek', side: 'right' },
  contact: { mode: 'spot', side: 'right', wave: true },
  project: { mode: 'peek', side: 'right' },
  next: { mode: 'spot', side: 'left', wave: true },
}

// adesivos 3D em volta do selo (coordenadas do palco do hero, ~5.8 x 4.6)
const STICKERS = [
  { kind: 'star', pos: [-2.1, 1.65, -0.9], s: 0.42, rot: [0.2, -0.4, 0.3], mat: 'pink', speed: 1.8 },
  { kind: 'heart', pos: [2.05, 1.55, -0.6], s: 0.36, rot: [0.1, 0.5, -0.25], mat: 'lilac', speed: 1.5 },
  { kind: 'sparkle', pos: [2.25, -1.25, 0.4], s: 0.34, rot: [0, -0.3, 0.2], mat: 'white', speed: 2.2 },
  { kind: 'sparkle', pos: [-2.25, -1.35, 0.3], s: 0.22, rot: [0, 0.4, -0.3], mat: 'chrome', speed: 2.4 },
  { kind: 'star', pos: [2.5, 0.25, -1.2], s: 0.18, rot: [0.3, 0.2, 0.6], mat: 'ink', speed: 2.0, desktopOnly: true },
  { kind: 'heart', pos: [-2.55, 0.15, -1.4], s: 0.16, rot: [0, 0.6, 0.3], mat: 'pink', speed: 1.7, desktopOnly: true },
]

const TOUCH = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches
const TOUCH_LINES = ['hero', 'twitch', 'contact', 'next', 'project']

const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const easeOutBack = (x) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2)
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function shadowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grd.addColorStop(0, 'rgba(90,40,85,0.55)')
  grd.addColorStop(1, 'rgba(90,40,85,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

export default function Guide() {
  const rig = useRef()
  const rigInner = useRef()
  const toto = useRef()
  const totoInner = useRef()
  const shadow = useRef()
  const ctrl = useRef({ wave: 0, happy: 0 })
  const mats = useMemo(puffyMaterials, [])
  const shadowMap = useMemo(shadowTexture, [])
  const st = useRef({
    key: null,
    hop: null,
    pos: new THREE.Vector3(),
    scale: 1,
    lean: 0,
    jump: 0,
    enter: 0,
    bubbleKey: null,
    bubbleUntil: 0,
    shown: new Set(),
    screen: { x: 0, y: 0, s: 1, side: 'right' },
  })
  const bubble = useRef(null)

  const poke = () => {
    const s = st.current
    s.jump = 0.0001
    s.bubbleUntil = performance.now() + 2600
    s.bubbleText = guideLines.poke[Math.floor(Math.random() * guideLines.poke.length)]
  }

  useFrame((state, dt) => {
    const s = st.current
    const vw = state.size.width
    const vh = state.size.height
    const mobile = vw < 820
    const rm = reduced()
    const toWorld = (x, y) => [x - vw / 2, vh / 2 - y]
    bubble.current ??= document.getElementById('guide-bubble')

    // entrada depois da tela de carregamento
    if (gl.entered) s.enter = Math.min(1, s.enter + dt / (rm ? 0.01 : 1.2))

    // ---- palco do hero (selo + adesivos), preso ao elemento [data-gl="hero"]
    const heroEl = document.querySelector('[data-gl="hero"]')
    let heroTarget = null
    if (heroEl && rig.current) {
      const r = heroEl.getBoundingClientRect()
      const u = Math.min(r.width / 5.8, r.height / 4.6)
      const [x, y] = toWorld(r.left + r.width / 2, r.top + r.height / 2)
      const pop = easeOutBack(Math.min(1, s.enter * 1.3))
      rig.current.visible = r.bottom > -100 && u > 1
      rig.current.position.set(x, y, 0)
      rig.current.scale.setScalar(u * Math.max(0.001, pop))
      const p = THREE.MathUtils.clamp(-r.top / vh, 0, 1.2)
      rigInner.current.rotation.y = p * 0.9 + state.pointer.x * 0.06
      rigInner.current.rotation.x = -state.pointer.y * 0.04
      heroTarget = { x, y: y + -0.3 * u, z: 0.2 * u, scale: 0.92 * u, screenY: r.top + r.height / 2 }
    } else if (rig.current) rig.current.visible = false

    // ---- seção ativa: a que cruza 55% da altura da tela
    const sections = document.querySelectorAll('[data-guide]')
    // (entre duas seções, vale a última que começou)
    let active = null
    for (const el of sections) {
      const r = el.getBoundingClientRect()
      if (r.top <= vh * 0.55) active = el
      else break
    }
    const name = active?.dataset.guide ?? 'project'
    const cfg = SPOTS[name] ?? SPOTS.project
    let mode = cfg.mode
    const side = cfg.side ?? 'right'

    // ---- alvo (em px do mundo)
    const size = mobile ? 34 : 52
    let target
    if (mode === 'hero' && heroTarget) {
      target = { ...heroTarget, lean: 0 }
    } else {
      let spot = null
      if (mode === 'spot') {
        const el = active?.querySelector('[data-guide-spot]')
        const r = el?.getBoundingClientRect()
        if (r && r.width > 4 && r.top > -r.height * 0.3 && r.bottom < vh + r.height * 0.3) spot = r
      }
      if (spot) {
        const sc = Math.min(spot.height / 3.4, spot.width / 2.6)
        const [x, y] = toWorld(spot.left + spot.width / 2, spot.top + spot.height / 2 + 0.27 * sc)
        target = { x, y, z: 0, scale: sc, lean: 0 }
      } else {
        mode = 'peek'
        const gx = side === 'right' ? vw - (mobile ? 18 : 40) - 1.25 * size : (mobile ? 18 : 40) + 1.25 * size
        const [x, y] = toWorld(gx, vh + 0.12 * size)
        target = { x, y, z: 0, scale: size, lean: side === 'right' ? 0.22 : -0.22 }
      }
    }
    const key = `${name}:${mode}`

    // ---- pulo entre lugares
    if (s.key === null) {
      s.pos.set(target.x, target.y, target.z)
      s.scale = target.scale
      s.lean = target.lean
    } else if (key !== s.key) {
      s.hop = rm ? null : { t: 0, from: s.pos.clone(), fromScale: s.scale, fromLean: s.lean }
    }
    s.key = key
    let spin = 0
    if (s.hop) {
      s.hop.t = Math.min(1, s.hop.t + dt / 0.9)
      const e = easeInOut(s.hop.t)
      s.pos.set(
        s.hop.from.x + (target.x - s.hop.from.x) * e,
        s.hop.from.y + (target.y - s.hop.from.y) * e + Math.sin(Math.PI * s.hop.t) * (mobile ? 90 : 160),
        s.hop.from.z + (target.z - s.hop.from.z) * e,
      )
      s.scale = s.hop.fromScale + (target.scale - s.hop.fromScale) * e
      s.lean = s.hop.fromLean + (target.lean - s.hop.fromLean) * e
      spin = e * Math.PI * 2
      if (s.hop.t >= 1) s.hop = null
    } else {
      s.pos.set(target.x, target.y, target.z)
      s.scale = target.scale
      s.lean = target.lean
    }

    // pulinho ao clicar
    let jumpY = 0
    if (s.jump > 0) {
      s.jump = Math.min(1, s.jump + dt / 0.75)
      jumpY = Math.sin(Math.PI * s.jump) * 0.9 * s.scale
      if (s.jump >= 1) s.jump = 0
    }
    // entrada: cai do alto
    const drop = (1 - easeOutBack(s.enter)) * vh * 0.9

    if (toto.current) {
      // fica um pouco à frente das imagens (z = 110) e compensa a perspectiva,
      // para aparecer exatamente no ponto da tela calculado acima
      const Z = 110
      const f = (1000 - Z) / 1000
      toto.current.position.set(s.pos.x * f, (s.pos.y + jumpY + drop) * f, Z)
      toto.current.scale.setScalar(s.scale * f)
      toto.current.rotation.set(0, spin, s.lean)
      toto.current.visible = s.enter > 0
      const bob = Math.sin(state.clock.elapsedTime * 1.6) * 0.05
      totoInner.current.position.y = mode === 'peek' ? 0 : bob
      // achata ao pular
      const sq = s.jump > 0 ? Math.sin(Math.PI * s.jump * 2) * 0.06 : 0
      totoInner.current.scale.set(1 + sq, 1 - sq, 1 + sq)
    }
    if (shadow.current) shadow.current.material.opacity = mode === 'peek' ? 0 : 0.8 * (1 - Math.min(1, jumpY / s.scale))

    // ---- posição na tela (para o olhar e o balão)
    const sx = s.pos.x + vw / 2
    const sy = vh / 2 - (s.pos.y + jumpY + drop)
    s.screen = { x: sx, y: sy, s: s.scale, side }

    // ---- balão de fala: aparece quando ele chega num lugar novo
    const now = performance.now()
    // em telas de toque, só as falas que não falam de mouse/rolagem lateral
    const touchOk = !TOUCH || TOUCH_LINES.includes(name)
    if (!s.hop && s.enter >= 1 && !s.shown.has(key) && guideLines[name] && touchOk) {
      s.shown.add(key)
      s.bubbleText = guideLines[name]
      s.bubbleUntil = now + 3400
    }
    const showBubble = now < s.bubbleUntil && !s.hop
    const b = bubble.current
    if (b) {
      if (b.textContent !== s.bubbleText && s.bubbleText) b.textContent = s.bubbleText
      b.classList.toggle('is-on', showBubble)
      b.dataset.side = mode === 'peek' ? side : 'right'
      const headY = sy - (mode === 'peek' ? 1.75 : 2.05) * s.scale
      const bx = mode === 'peek' && side === 'right' ? sx - 0.4 * s.scale : sx + 0.4 * s.scale
      b.style.transform = `translate3d(${bx}px, ${headY}px, 0)`
    }

    // ---- poses
    const c = ctrl.current
    const wantWave = (cfg.wave && mode === 'spot') || (mode === 'hero' && showBubble)
    c.wave += ((wantWave ? 1 : 0) - c.wave) * Math.min(1, dt * 5)
    c.happy += ((s.jump > 0 ? 1 : 0) - c.happy) * Math.min(1, dt * 8)
  })

  const getLook = (state) => {
    const { x, y } = st.current.screen
    const vw = state.size.width
    const vh = state.size.height
    if (gl.mouse.x < -900) return [0, 0]
    return [
      THREE.MathUtils.clamp((gl.mouse.x - x) / (vw * 0.35), -1.2, 1.2),
      THREE.MathUtils.clamp((y - gl.mouse.y) / (vh * 0.45), -1, 1.2),
    ]
  }

  const mobileStickers = typeof window !== 'undefined' && window.innerWidth < 820

  return (
    <>
      <group ref={rig} visible={false}>
        <group ref={rigInner}>
          <Float speed={1.1} rotationIntensity={0.08} floatIntensity={0.3} floatingRange={[-0.05, 0.05]}>
            <TotoroBadge radius={1.95} position={[0, 0.2, -1.1]} totoro={false} spin={false} tiltAmount={0.35} />
          </Float>
          {STICKERS.filter((k) => !(mobileStickers && k.desktopOnly)).map((k, i) => (
            <Float key={i} speed={k.speed} rotationIntensity={1.1} floatIntensity={0.7} floatingRange={[-0.1, 0.1]}>
              <Puffy kind={k.kind} material={mats[k.mat]} position={k.pos} rotation={k.rot} scale={k.s} />
            </Float>
          ))}
        </group>
      </group>
      <group
        ref={toto}
        visible={false}
        onClick={(e) => {
          e.stopPropagation()
          poke()
        }}
        onPointerOver={() => document.documentElement.classList.add('over-guide')}
        onPointerOut={() => document.documentElement.classList.remove('over-guide')}
      >
        <group ref={totoInner}>
          <Totoro3D ctrl={ctrl} getLook={getLook} />
        </group>
        <mesh ref={shadow} position={[0, -1.42, -0.6]} scale={[2.6, 0.55, 1]} renderOrder={-1}>
          <planeGeometry />
          <meshBasicMaterial map={shadowMap} transparent depthWrite={false} />
        </mesh>
      </group>
    </>
  )
}
