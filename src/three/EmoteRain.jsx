import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { usePuffyGeometry, holoMaterials } from './Puffy.jsx'
import Totoro3D from './Totoro3D.jsx'
import { StudioLights } from './shared.jsx'
import { sound } from '../fx/sound.js'

/*
 * Chuva de emotes 3D na seção da Twitch: quando a seção aparece, estrelas,
 * corações, brilhos e alguns Totoros caem, quicam e empilham no fundo.
 * O mouse empurra a pilha; clique perto dela e os emotes pulam.
 * Física 2D própria (círculos), em pixels — câmera ortográfica, 1 unidade = 1 px.
 */

const KINDS = ['star', 'heart', 'sparkle', 'star', 'heart', 'sparkle', 'heart', 'star']
const MATS = ['holoPink', 'holoLilac', 'holoWhite', 'chrome', 'holoPink', 'ink', 'holoLilac', 'holoWhite']
const COUNT = 34
const TOTOROS = 3
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const mouse = { x: -9999, y: -9999, vx: 0, vy: 0, t: 0, click: null }

export default function EmoteRain() {
  const gl = useThree((s) => s.gl)
  const size = useThree((s) => s.size)
  const mats = useMemo(holoMaterials, [])
  const geos = {
    star: usePuffyGeometry('star'),
    heart: usePuffyGeometry('heart'),
    sparkle: usePuffyGeometry('sparkle'),
  }
  const refs = useRef([])
  const bodies = useMemo(() => {
    const out = []
    for (let i = 0; i < COUNT + TOTOROS; i++) {
      const totoro = i >= COUNT
      out.push({
        i,
        kind: totoro ? 'totoro' : KINDS[i % KINDS.length],
        mat: MATS[(i * 3) % MATS.length],
        r: totoro ? 46 : 20 + ((i * 37) % 23),
        x: 0,
        y: -9999,
        vx: 0,
        vy: 0,
        a: Math.random() * Math.PI * 2,
        va: 0,
        tilt: [(Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 0.9],
        delay: totoro ? 0.6 + (i - COUNT) * 0.5 : i * 0.06,
        alive: false,
      })
    }
    return out
  }, [])
  const st = useRef({ started: false, t: 0 })

  useEffect(() => {
    const move = (e) => {
      const r = gl.domElement.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      const now = performance.now()
      const dt = Math.max(8, now - mouse.t) / 1000
      mouse.vx = (x - mouse.x) / dt
      mouse.vy = (y - mouse.y) / dt
      mouse.x = x
      mouse.y = y
      mouse.t = now
    }
    const down = (e) => {
      const r = gl.domElement.getBoundingClientRect()
      mouse.click = { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down, { passive: true })
    // "Seguir" na live: uma rajada de emotes cai de novo
    const burst = () => {
      const W = gl.domElement.clientWidth
      bodies.forEach((b, i) => {
        if (i % 2) return
        b.alive = true
        b.x = W * (0.1 + Math.random() * 0.8)
        b.y = -b.r - Math.random() * 400
        b.vx = (Math.random() - 0.5) * 200
        b.vy = 300 + Math.random() * 300
        b.va = (Math.random() - 0.5) * 8
      })
      st.current.started = true
    }
    window.addEventListener('emote-burst', burst)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('emote-burst', burst)
    }
  }, [gl, bodies])

  useFrame((state, dtRaw) => {
    const W = size.width
    const H = size.height
    const S = st.current
    const rm = reduced()
    // começa quando a seção está bem visível
    if (!S.started) {
      const r = gl.domElement.getBoundingClientRect()
      if (r.top < innerHeight * 0.55) S.started = true
      else return
    }
    S.t += dtRaw
    const g = 2400
    const steps = 3
    const dt = Math.min(dtRaw, 1 / 30) / steps

    // nascem no alto, em fila, espalhados na largura
    for (const b of bodies) {
      if (!b.alive && S.t > b.delay) {
        b.alive = true
        b.x = W * (0.08 + Math.random() * 0.84)
        b.y = rm ? H - b.r - Math.random() * 60 : -b.r - Math.random() * 80
        b.vx = (Math.random() - 0.5) * 160
        b.vy = rm ? 0 : 200 + Math.random() * 300
        b.va = (Math.random() - 0.5) * 6
        if (b.kind === 'totoro') sound.pop()
      }
    }

    // clique perto da pilha: tudo pula
    if (mouse.click) {
      const c = mouse.click
      mouse.click = null
      let hitAny = false
      for (const b of bodies) {
        if (!b.alive) continue
        const d = Math.hypot(b.x - c.x, b.y - c.y)
        if (d < 220) {
          const k = 1 - d / 220
          b.vy -= 1500 * k
          b.vx += (b.x - c.x) * 6 * k
          b.va += (Math.random() - 0.5) * 20 * k
          hitAny = true
        }
      }
      if (hitAny) sound.boing(1)
    }

    for (let s = 0; s < steps; s++) {
      for (const b of bodies) {
        if (!b.alive) continue
        b.vy += g * dt
        b.vx *= 0.999
        b.x += b.vx * dt
        b.y += b.vy * dt
        b.a += b.va * dt
        b.va *= 0.995
        // chão e paredes
        if (b.y > H - b.r) {
          b.y = H - b.r
          if (b.vy > 0) b.vy *= -0.32
          b.vx *= 0.92
          b.va = b.va * 0.9 + (b.vx / b.r) * 0.1
        }
        if (b.x < b.r) {
          b.x = b.r
          b.vx = Math.abs(b.vx) * 0.5
        }
        if (b.x > W - b.r) {
          b.x = W - b.r
          b.vx = -Math.abs(b.vx) * 0.5
        }
        // o mouse empurra (é um círculo que se move)
        const mr = 70
        const dx = b.x - mouse.x
        const dy = b.y - mouse.y
        const d = Math.hypot(dx, dy)
        if (d < mr + b.r && d > 0.01) {
          const nx = dx / d
          const ny = dy / d
          const push = mr + b.r - d
          b.x += nx * push
          b.y += ny * push
          b.vx += nx * 400 * dt * 60 * 0.2 + mouse.vx * 0.04
          b.vy += ny * 400 * dt * 60 * 0.2 + mouse.vy * 0.04
          b.va += (mouse.vx * ny - mouse.vy * nx) * 0.0004
        }
      }
      // colisões entre emotes
      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i]
        if (!a.alive) continue
        for (let j = i + 1; j < bodies.length; j++) {
          const b = bodies[j]
          if (!b.alive) continue
          const dx = b.x - a.x
          const dy = b.y - a.y
          const min = a.r + b.r
          const d2 = dx * dx + dy * dy
          if (d2 >= min * min || d2 < 0.0001) continue
          const d = Math.sqrt(d2)
          const nx = dx / d
          const ny = dy / d
          const over = (min - d) / 2
          a.x -= nx * over
          a.y -= ny * over
          b.x += nx * over
          b.y += ny * over
          const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
          if (rv < 0) {
            const j2 = -(1 + 0.25) * rv * 0.5
            a.vx -= j2 * nx
            a.vy -= j2 * ny
            b.vx += j2 * nx
            b.vy += j2 * ny
            const tv = (b.vx - a.vx) * -ny + (b.vy - a.vy) * nx
            a.va += tv * 0.002
            b.va -= tv * 0.002
          }
        }
      }
    }
    mouse.vx *= 0.8
    mouse.vy *= 0.8

    // desenha
    for (const b of bodies) {
      const m = refs.current[b.i]
      if (!m) continue
      m.visible = b.alive
      if (!b.alive) continue
      m.position.set(b.x - W / 2, H / 2 - b.y, 0)
      const sc = b.kind === 'totoro' ? b.r / 1.65 : b.r * 0.86
      m.scale.setScalar(sc)
      m.rotation.set(b.tilt[0], b.tilt[1] + (b.kind === 'totoro' ? Math.sin(state.clock.elapsedTime + b.i) * 0.4 : 0), -b.a)
    }
  })

  return (
    <>
      <StudioLights />
      {bodies.map((b) =>
        b.kind === 'totoro' ? (
          <group key={b.i} ref={(el) => (refs.current[b.i] = el)} visible={false}>
            <group position={[0, -0.25, 0]}>
              <Totoro3D follow={false} />
            </group>
          </group>
        ) : (
          <mesh key={b.i} ref={(el) => (refs.current[b.i] = el)} geometry={geos[b.kind]} material={mats[b.mat]} visible={false} />
        ),
      )}
    </>
  )
}
