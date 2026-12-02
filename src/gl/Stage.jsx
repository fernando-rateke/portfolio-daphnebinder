import { Suspense, useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { Canvas, advance, useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { gl, subscribe, getVersion, setGLOn } from './store.js'
import ImagePlane, { loadTexture, makeImageMaterial, planeGeometry, scroll } from './ImagePlane.jsx'
import Guide from './Guide.jsx'
import { StudioLights } from '../three/shared.jsx'

const CAM_Z = 1000

/**
 * Faz o canvas andar junto com a rolagem: em vez do loop próprio do R3F,
 * cada quadro é desenhado no ticker do GSAP, logo depois do Lenis e do
 * ScrollTrigger. Assim as imagens WebGL nunca "atrasam" em relação ao DOM.
 * A câmera é ajustada para que 1 unidade = 1 pixel no plano z = 0.
 */
function Driver() {
  const get = useThree((s) => s.get)
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)

  useEffect(() => {
    camera.position.set(0, 0, CAM_Z)
    camera.fov = (2 * Math.atan(size.height / 2 / CAM_Z) * 180) / Math.PI
    camera.near = 1
    camera.far = 6000
    camera.aspect = size.width / size.height
    camera.updateProjectionMatrix()
  }, [camera, size])

  useEffect(() => {
    let last = window.scrollY
    const tick = (time) => {
      const y = window.scrollY
      const raw = window.__lenis ? window.__lenis.velocity : y - last
      last = y
      scroll.vel += (THREE.MathUtils.clamp(raw, -60, 60) - scroll.vel) * 0.18
      advance(time, true, get())
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [get])
  return null
}

function Planes() {
  useSyncExternalStore(subscribe, getVersion)
  return [...gl.planes.values()].map((e) => <ImagePlane key={e.id} entry={e} />)
}

/** Prévia que segue o mouse no índice de trabalhos (com inércia e inclinação). */
function Preview() {
  const mesh = useRef()
  const renderer = useThree((s) => s.gl)
  const mat = useMemo(makeImageMaterial, [])
  const st = useRef({ x: 0, y: 0, a: 0, src: null, reveal: 0, init: false })

  useFrame((state, dt) => {
    const m = mesh.current
    const s = st.current
    const p = gl.preview
    const vw = state.size.width
    const vh = state.size.height
    if (p.src && p.src !== s.src) {
      s.src = p.src
      s.reveal = 0
      loadTexture(p.src, renderer).then((t) => {
        if (s.src !== p.src) return
        mat.uniforms.uTex.value = t
        mat.uniforms.uImg.value.set(t.image.width, t.image.height)
      })
    }
    const w = Math.min(380, vw * 0.3)
    const h = w * 0.72
    const tx = gl.mouse.x
    const ty = gl.mouse.y
    if (!s.init) {
      s.x = tx
      s.y = ty
      s.init = true
    }
    const k = 1 - Math.exp(-dt * 9)
    const dx = tx - s.x
    s.x += dx * k
    s.y += (ty - s.y) * k
    if (p.snap) {
      s.a = 0
      p.snap = false
    }
    s.a += ((p.visible && mat.uniforms.uTex.value ? 1 : 0) - s.a) * (1 - Math.exp(-dt * 10))
    s.reveal = Math.min(1, s.reveal + dt / 0.6)
    m.visible = s.a > 0.01
    const scale = 0.85 + s.a * 0.15
    m.position.set(s.x - vw / 2, vh / 2 - s.y, 40)
    m.scale.set(w * scale, h * scale, 1)
    m.rotation.z = THREE.MathUtils.clamp(-dx * 0.004, -0.25, 0.25)
    const u = mat.uniforms
    u.uSize.value.set(w, h)
    u.uRadius.value = 18
    u.uVel.value = THREE.MathUtils.clamp(dx * 0.25, -40, 40)
    u.uReveal.value = s.reveal
    u.uAlpha.value = s.a
    u.uTime.value = state.clock.elapsedTime
    // a transição de página parte daqui
    p.rect = { left: s.x - (w * scale) / 2, top: s.y - (h * scale) / 2, width: w * scale, height: h * scale }
  })
  return <mesh ref={mesh} geometry={planeGeometry} material={mat} visible={false} renderOrder={5} />
}

export default function Stage() {
  useEffect(() => {
    setGLOn(true)
    return () => setGLOn(false)
  }, [])
  return (
    <div className="stage" aria-hidden="true">
      <Canvas
        frameloop="never"
        dpr={[1, 1.6]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0, CAM_Z], fov: 50, near: 1, far: 6000 }}
        eventSource={document.getElementById('root')}
        eventPrefix="client"
      >
        <Driver />
        <StudioLights />
        <Planes />
        <Preview />
        <Suspense fallback={null}>
          <Guide />
        </Suspense>
      </Canvas>
    </div>
  )
}
