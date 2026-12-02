import { Suspense, useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Float, Mask, useMask } from '@react-three/drei'
import * as THREE from 'three'
import TotoroBadge from './TotoroBadge.jsx'
import Totoro3D from './Totoro3D.jsx'
import Puffy, { holoMaterials } from './Puffy.jsx'
import HoloTitle from './HoloTitle.jsx'
import { StudioLights } from './shared.jsx'
import { updateWindowCamera, pxToWorld } from './windowCamera.js'
import { tilt } from '../fx/tilt.js'
import { sound } from '../fx/sound.js'

/*
 * Hero "holograma":
 * - a câmera de janela (windowCamera.js) segue o giroscópio / mouse, então o plano
 *   da tela fica parado e o que está na frente dele parece sair do monitor;
 * - o selo da Daphne é uma janela vazada para um túnel rosa "dentro da tela";
 * - o Totoro começa lá dentro, passa a perna pela borda, pula para fora da tela e
 *   cai em cima do nome, que afunda como colchão;
 * - clique no Totoro: ele pula no colchão. Clique no selo: ele volta para dentro.
 * - digite "totoro" em qualquer lugar: surpresa.
 */

const R = 1.95 // raio do selo (unidades do palco, ~5.8 x 4.6)
const HOLE = R * 0.71
const MASK_ID = 1
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const easeOut = (x) => 1 - Math.pow(1 - x, 3)

// adesivos 3D holográficos; z > 0 = fora da tela
const STICKERS = [
  { kind: 'star', pos: [-2.15, 1.7, 1.3], s: 0.42, rot: [0.2, -0.4, 0.3], mat: 'holoPink', speed: 1.8 },
  { kind: 'heart', pos: [2.1, 1.6, 2.1], s: 0.36, rot: [0.1, 0.5, -0.25], mat: 'holoLilac', speed: 1.5 },
  { kind: 'sparkle', pos: [2.3, -1.3, 1.6], s: 0.34, rot: [0, -0.3, 0.2], mat: 'holoWhite', speed: 2.2 },
  { kind: 'sparkle', pos: [-2.3, -1.4, 0.5], s: 0.22, rot: [0, 0.4, -0.3], mat: 'chrome', speed: 2.4 },
  { kind: 'star', pos: [2.55, 0.3, -1.0], s: 0.18, rot: [0.3, 0.2, 0.6], mat: 'ink', speed: 2.0, desktopOnly: true },
  { kind: 'heart', pos: [-2.6, 0.2, 2.6], s: 0.16, rot: [0, 0.6, 0.3], mat: 'holoPink', speed: 1.7, desktopOnly: true },
]

/** Fundo do túnel dentro do selo: brilho rosa com estrelinhas. */
function wallTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(256, 230, 10, 256, 256, 300)
  grd.addColorStop(0, '#ffe6fb')
  grd.addColorStop(0.35, '#f39be9')
  grd.addColorStop(0.75, '#7a3f74')
  grd.addColorStop(1, '#2a1a2c')
  g.fillStyle = grd
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * 512
    const y = Math.random() * 512
    const r = Math.random() * 2.2 + 0.4
    g.fillStyle = `rgba(255,255,255,${0.4 + Math.random() * 0.6})`
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fill()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Mundo dentro do selo (só aparece através do furo, pela máscara). */
function Inside({ mats }) {
  const mask = useMask(MASK_ID)
  const wall = useMemo(wallTexture, [])
  const tunnel = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3a2340', roughness: 0.8, side: THREE.BackSide, ...mask }), [mask])
  const back = useMemo(() => new THREE.MeshBasicMaterial({ map: wall, ...mask }), [wall, mask])
  const sparkle = useMemo(() => Object.assign(mats.holoWhite.clone(), mask), [mats, mask])
  return (
    <>
      <Mask id={MASK_ID} position={[0, 0, 0.125]}>
        <circleGeometry args={[HOLE, 96]} />
      </Mask>
      <mesh material={tunnel} position={[0, 0, -1.2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[HOLE, HOLE * 0.82, 2.6, 64, 1, true]} />
      </mesh>
      <mesh material={back} position={[0, 0, -2.49]}>
        <circleGeometry args={[HOLE * 0.84, 64]} />
      </mesh>
      <Float speed={2} floatIntensity={0.6} rotationIntensity={1.2}>
        <Puffy kind="sparkle" material={sparkle} position={[-0.75, 0.6, -1.8]} scale={0.14} />
        <Puffy kind="star" material={sparkle} position={[0.8, -0.55, -2.1]} scale={0.12} />
      </Float>
    </>
  )
}

const pointerIn = { inside: false }

export default function HeroScene({ heroRef }) {
  const gl = useThree((s) => s.gl)
  const mats = useMemo(holoMaterials, [])
  const stage = useRef()
  const toto = useRef()
  const totoInner = useRef()
  const titleApi = useRef(null)
  const ctrl = useRef({ wave: 0, happy: 0, foot: 0 })
  const totoMats = useRef([])
  const world = useRef({ W: 1, H: 1, C: new THREE.Vector3(), u: 1, lines: [], mouseInside: false, mobile: false })
  const seq = useRef({ phase: 'wait', t: 0, pos: new THREE.Vector3(), scale: 0.5, spin: 0, sq: 0, masked: true, from: null, giant: 0, landX: 0, look: null, hello: false })

  // máscara do selo nos materiais do Totoro enquanto ele está "lá dentro"
  const setMasked = (on) => {
    const m = on ? useMask(MASK_ID) : { stencilWrite: false }
    totoMats.current.forEach((mat) => Object.assign(mat, m))
    seq.current.masked = on
  }
  const onMaterials = useMemo(() => (list) => (totoMats.current = list), [])

  useEffect(() => {
    const hero = heroRef.current
    const move = (e) => {
      const r = hero.getBoundingClientRect()
      pointerIn.inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
    }
    window.addEventListener('pointermove', move, { passive: true })
    // segredo: digitar "totoro"
    let buf = ''
    const key = (e) => {
      buf = (buf + (e.key || '').toLowerCase()).slice(-6)
      if (buf === 'totoro') {
        seq.current.giant = 0.0001
        sound.roar()
      }
    }
    window.addEventListener('keydown', key)
    const giant = () => {
      seq.current.giant = 0.0001
      sound.roar()
    }
    window.addEventListener('totoro-giant', giant)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('keydown', key)
      window.removeEventListener('totoro-giant', giant)
    }
  }, [heroRef])

  // câmera + medidas do DOM (roda antes de tudo no quadro)
  useFrame((state) => {
    const { W, H } = updateWindowCamera(state, { amount: 0.24 })
    const w = world.current
    w.W = W
    w.H = H
    w.mobile = state.size.width < 820
    w.mouseInside = pointerIn.inside
    const cr = gl.domElement.getBoundingClientRect()
    const toW = (x, y) => pxToWorld(x - cr.left, y - cr.top, state.size, W, H)
    const st = heroRef.current?.querySelector('.hero__stage')?.getBoundingClientRect()
    if (st) {
      const [x, y] = toW(st.left + st.width / 2, st.top + st.height / 2)
      const ww = (st.width / state.size.width) * W
      const hh = (st.height / state.size.height) * H
      w.u = Math.min(ww / 5.8, hh / 4.6)
      w.C.set(x, y, 0)
    }
    const spans = heroRef.current?.querySelectorAll('.hero__title > span') ?? []
    w.lines = [...spans].map((sp) => {
      const r = sp.getBoundingClientRect()
      // largura real do texto (o span é block e ocupa a coluna toda)
      const range = document.createRange()
      range.selectNodeContents(sp)
      const tr = range.getBoundingClientRect()
      const [x0, yc] = toW(tr.left, r.top + r.height * 0.56)
      const [x1] = toW(tr.right, 0)
      return { x0, x1, yc }
    })
  }, -1)

  // ---- sequência do Totoro
  useFrame((state, dt) => {
    dt = Math.min(dt, 1 / 30)
    const w = world.current
    const S = seq.current
    const api = titleApi.current
    const u = w.u
    const rm = reduced()
    const local = (x, y, z) => new THREE.Vector3(w.C.x + x * u, w.C.y + y * u, z * u)
    if (stage.current) {
      stage.current.position.copy(w.C)
      stage.current.scale.setScalar(u)
    }
    const insidePos = local(0, -0.15, -1.05)
    const insideScale = 0.55 * u
    const rimPos = local(0, 1.02, 0.45)
    const landScale = api?.ready() ? api.scale() * 0.36 : insideScale
    const landPoint = () => {
      const L = api.landing(w.mobile ? 0.62 : 0.72)
      return new THREE.Vector3(L.x, L.y + 1.32 * landScale, 0.35 * api.scale())
    }
    const started = !document.documentElement.classList.contains('is-locked')
    S.t += dt
    const go = (phase) => {
      S.phase = phase
      S.t = 0
      S.from = { pos: S.pos.clone(), scale: S.scale }
    }
    let foot = 0
    let lean = 0

    switch (S.phase) {
      case 'wait': {
        // ele já estava aqui: sentado no nome, distraído, olhando para o selo
        if (!api?.ready()) {
          S.pos.copy(insidePos)
          S.scale = insideScale
          setMasked(true)
          break
        }
        if (S.masked) setMasked(false)
        const L = landPoint()
        S.pos.copy(L)
        S.scale = landScale
        S.spin = 0.85
        S.look = [1.1, 0.35]
        if (started) go(rm ? 'sit' : 'chill')
        break
      }
      case 'chill': {
        // vira devagar, percebe a visita ("hm?"), dá um tchauzinho e fica
        const L = landPoint()
        S.pos.set(L.x, L.y + api.sinkAt(L.x), L.z)
        S.scale = landScale
        const turn = easeInOut(THREE.MathUtils.clamp((S.t - 0.9) / 1.1, 0, 1))
        S.spin = 0.85 * (1 - turn)
        S.look = [1.1 * (1 - turn), 0.35 * (1 - turn)]
        if (S.t > 1.75 && !S.hello) {
          S.hello = true
          S.sq = 0.12
          sound.hm()
          setTimeout(() => sound.hello(), 450)
        }
        ctrl.current.wave = S.t > 2.1 && S.t < 3.9 ? 1 : 0
        if (S.t > 4.3) {
          S.look = null
          ctrl.current.wave = 0
          go('sit')
        }
        break
      }
      case 'inside': {
        S.pos.copy(insidePos)
        S.pos.y += Math.sin(state.clock.elapsedTime * 3) * 0.04 * u
        S.scale = insideScale
        if (!S.masked) setMasked(true)
        if (S.t > 1.1 && api?.ready()) go('climb')
        break
      }
      case 'climb': {
        const p = Math.min(1, S.t / 1.0)
        const e = easeInOut(p)
        S.pos.lerpVectors(S.from.pos, rimPos, e)
        S.pos.y += Math.sin(Math.PI * p) * 0.25 * u
        S.scale = THREE.MathUtils.lerp(S.from.scale, insideScale * 1.1, e)
        foot = Math.sin(Math.PI * Math.min(1, p * 1.3))
        lean = -0.25 * Math.sin(Math.PI * p)
        if (p > 0.55 && S.masked) setMasked(false)
        if (p >= 1) go('crouch')
        break
      }
      case 'crouch': {
        S.sq = Math.sin(Math.min(1, S.t / 0.3) * Math.PI * 0.5) * 0.16
        if (S.t > 0.3) {
          S.sq = 0
          go('jump')
          sound.whoosh()
        }
        break
      }
      case 'jump':
      case 'return': {
        const dur = 1.0
        const p = Math.min(1, S.t / dur)
        const e = easeInOut(p)
        const to = S.phase === 'jump' ? landPoint() : rimPos
        const toScale = S.phase === 'jump' ? landScale : insideScale * 1.1
        S.pos.lerpVectors(S.from.pos, to, e)
        // arco para cima e PARA FORA da tela (z positivo), girando
        S.pos.y += Math.sin(Math.PI * p) * (w.mobile ? 1.4 : 2.1) * u
        S.pos.z += Math.sin(Math.PI * p) * 3.2 * u
        S.scale = THREE.MathUtils.lerp(S.from.scale, toScale, e)
        S.spin = e * Math.PI * 2
        S.sq = -Math.sin(Math.PI * p) * 0.1
        if (p >= 1) {
          S.spin = 0
          S.sq = 0
          if (S.phase === 'jump') {
            api.impulse(to.x, 1.25)
            S.landX = to.x
            S.sq = 0.28
            ctrl.current.happy = 1
            sound.land()
            go('sit')
          } else {
            setMasked(true)
            go('dive')
          }
        }
        break
      }
      case 'dive': {
        const p = Math.min(1, S.t / 0.6)
        S.pos.lerpVectors(S.from.pos, insidePos, easeInOut(p))
        S.scale = THREE.MathUtils.lerp(S.from.scale, insideScale, p)
        if (p >= 1) go('inside')
        break
      }
      case 'sit':
      case 'bounce': {
        if (!api?.ready()) break
        const L = landPoint()
        S.landX = L.x
        S.scale += (landScale - S.scale) * Math.min(1, dt * 8)
        if (S.masked) setMasked(false)
        let hop = 0
        if (S.phase === 'bounce') {
          const p = Math.min(1, S.t / 0.65)
          hop = Math.sin(Math.PI * p) * 1.3 * landScale
          S.spin = p * Math.PI * 2
          if (p >= 1) {
            S.spin = 0
            api.impulse(L.x, 1)
            S.sq = 0.22
            sound.land()
            go('sit')
          }
        }
        // "boia" junto com o colchão de letras
        S.pos.set(L.x, L.y + api.sinkAt(L.x) + hop, L.z)
        break
      }
    }

    // achatar/esticar volta ao normal
    if (S.phase !== 'crouch' && S.phase !== 'jump' && S.phase !== 'return') S.sq += (0 - S.sq) * Math.min(1, dt * 7)
    ctrl.current.happy += (0 - ctrl.current.happy) * Math.min(1, dt * 0.9)
    if (S.phase !== 'chill' && !(S.giant > 0)) ctrl.current.wave = 0
    ctrl.current.foot = foot

    // segredo: Totoro gigante por alguns segundos
    let g = 1
    if (S.giant > 0) {
      S.giant += dt
      const p = S.giant
      g = 1 + 2.2 * easeOut(Math.min(1, p / 0.6)) * (p > 3.2 ? Math.max(0, 1 - (p - 3.2) / 0.6) : 1)
      ctrl.current.wave = p < 3 ? 1 : 0
      if (p > 3.8) {
        S.giant = 0
        ctrl.current.wave = 0
      }
    }

    if (toto.current) {
      toto.current.position.copy(S.pos)
      if (S.giant > 0) toto.current.position.z += 2 * u
      toto.current.scale.setScalar(S.scale * g)
      toto.current.rotation.set(lean, S.spin, 0)
      totoInner.current.scale.set(1 + S.sq * 0.6, 1 - S.sq, 1 + S.sq * 0.6)
    }
  })

  const getLook = (state) => {
    const L = seq.current.look
    const p = tilt.source === 'gyro' ? [tilt.x, tilt.y] : [state.pointer.x, state.pointer.y]
    return L ? [L[0] + p[0] * 0.15, L[1] + p[1] * 0.15] : p
  }
  const getRects = () => world.current
  const mobile = typeof window !== 'undefined' && window.innerWidth < 820

  return (
    <>
      <StudioLights />
      <group ref={stage}>
        <group
          onClick={(e) => {
            e.stopPropagation()
            const S = seq.current
            if (S.phase === 'sit') {
              S.phase = 'return'
              S.t = 0
              S.from = { pos: S.pos.clone(), scale: S.scale }
              sound.whoosh()
            }
          }}
        >
          <TotoroBadge radius={R} hollow totoro={false} spin={false} tiltAmount={0} position={[0, 0, 0]} rimMaterial={mats.rim}>
            <Inside mats={mats} />
          </TotoroBadge>
        </group>
        {STICKERS.filter((k) => !(mobile && k.desktopOnly)).map((k, i) => (
          <Float key={i} speed={k.speed} rotationIntensity={1.1} floatIntensity={0.7} floatingRange={[-0.1, 0.1]}>
            <Puffy kind={k.kind} material={mats[k.mat]} position={k.pos} rotation={k.rot} scale={k.s} />
          </Float>
        ))}
      </group>
      <Suspense fallback={null}>
        <HoloTitle api={titleApi} getRects={getRects} instant start={() => true} material={mats.letters} />
      </Suspense>
      <group
        ref={toto}
        onClick={(e) => {
          e.stopPropagation()
          const S = seq.current
          if (S.phase === 'sit') {
            S.phase = 'bounce'
            S.t = 0
            ctrl.current.happy = 1
            sound.boing(1)
          }
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <group ref={totoInner}>
          <Totoro3D ctrl={ctrl} getLook={getLook} onMaterials={onMaterials} />
        </group>
      </group>
    </>
  )
}
