import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import { sound } from '../fx/sound.js'

/*
 * "Daphne Binder" em letras 3D infladas (como balão), presas por molas ao lugar
 * do <h1> do DOM. O cursor empurra, elas balançam e voltam; clique numa letra e
 * ela pula; quando o Totoro cai em cima, elas afundam como colchão.
 * O <h1> continua no DOM (acessibilidade, SEO e layout), só fica transparente.
 */

const LINES = ['Daphne', 'Binder']
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** @param instant  letras já no lugar (sem a queda de entrada) */
export default function HoloTitle({ api, getRects, start, material, instant = false }) {
  const font = useLoader(FontLoader, '/fonts/baloo2-800.typeface.json')
  const meshes = useRef([])

  // uma geometria por letra (balão: chanfro grande e arredondado)
  const letters = useMemo(() => {
    const geos = {}
    const out = []
    LINES.forEach((line, li) => {
      let x = 0
      ;[...line].forEach((ch) => {
        const gd = font.data.glyphs[ch]
        const ha = (gd?.ha ?? 500) / 1000
        if (!geos[ch]) {
          const g = new TextGeometry(ch, {
            font,
            size: 1,
            depth: 0.16,
            curveSegments: 10,
            bevelEnabled: true,
            bevelThickness: 0.13,
            bevelSize: 0.045,
            bevelSegments: 7,
          })
          g.computeBoundingBox()
          const { min, max } = g.boundingBox
          const cx = (min.x + max.x) / 2 // (antes de recentralizar)
          const info = { w: max.x - min.x, h: max.y, cx }
          g.translate(-cx, 0, -0.08)
          g.computeVertexNormals()
          geos[ch] = { g, ...info }
        }
        out.push({ ch, line: li, x: x + geos[ch].cx, top: geos[ch].h, geo: geos[ch].g })
        x += ha
      })
      out.filter((l) => l.line === li).forEach((l) => (l.lineW = x))
    })
    return out.map((l, i) => ({
      ...l,
      i,
      rest: new THREE.Vector3(),
      off: new THREE.Vector3(0, 0, 0),
      vel: new THREE.Vector3(),
      rot: new THREE.Vector3(),
      rotV: new THREE.Vector3(),
      sq: 0,
      sqV: 0,
      delay: i * 0.07,
      entered: false,
    }))
  }, [font])

  const st = useRef({ s: 1, t: 0, lastBoing: 0, ready: false })

  // a fonte 3D carregou: o texto do DOM fica transparente (continua lá para leitores de tela)
  useEffect(() => {
    const hero = document.querySelector('.hero')
    hero?.classList.add('title-3d')
    return () => hero?.classList.remove('title-3d')
  }, [])
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), [])
  const hit = useMemo(() => new THREE.Vector3(), [])

  // API para o Totoro: onde pousar e como afundar as letras
  api.current = {
    ready: () => st.current.ready,
    scale: () => st.current.s,
    /** ponto em cima da linha 1, perto do fim do "Daphne" */
    landing: (frac = 0.7) => {
      const line = letters.filter((l) => l.line === 0)
      const target = line[0].lineW * frac
      let best = line[0]
      for (const l of line) if (Math.abs(l.x - target) < Math.abs(best.x - target)) best = l
      const s = st.current.s
      return new THREE.Vector3(best.rest.x, best.rest.y + 0.74 * s + best.off.y, best.rest.z + 0.1)
    },
    /** afundamento médio das letras perto de x (para o Totoro "boiar" junto) */
    sinkAt: (x) => {
      const s = st.current.s
      let sum = 0
      let n = 0
      for (const l of letters) {
        if (l.line !== 0) continue
        const d = Math.abs(l.rest.x - x)
        if (d < 0.7 * s) {
          sum += l.off.y
          n++
        }
      }
      return n ? sum / n : 0
    },
    impulse: (x, power = 1) => {
      const s = st.current.s
      for (const l of letters) {
        const d = Math.abs(l.rest.x - x) / s
        if (d > 1.8) continue
        const w = (1 - d / 1.8) * power * (l.line === 0 ? 1 : 0.45)
        l.vel.y -= 7.5 * s * w
        l.sqV += 9 * w
        l.rotV.z += (l.rest.x > x ? -1 : 1) * 3 * w
      }
    },
  }

  useFrame((state, dt) => {
    const rects = getRects()
    if (!rects) return
    dt = Math.min(dt, 1 / 30)
    const S = st.current
    const rm = reduced()
    // posição de descanso: cada linha ocupa o retângulo do <span> do <h1>
    const lineRects = rects.lines
    if (!lineRects?.length) return
    let s = 1
    for (const l of letters) {
      const r = lineRects[l.line]
      if (!r) continue
      s = (r.x1 - r.x0) / l.lineW
      // a caixa do texto vai do topo das maiúsculas até um pouco abaixo da linha base
      const baseline = r.yc - 0.36 * s
      l.rest.set(r.x0 + l.x * s, baseline, 0)
    }
    S.s = s
    S.ready = true
    if (start()) S.t += dt

    // mouse no plano z = 0
    state.raycaster.setFromCamera(state.pointer, state.camera)
    const hasMouse = state.raycaster.ray.intersectPlane(plane, hit) && rects.mouseInside

    for (const l of letters) {
      const m = meshes.current[l.i]
      if (!m) continue
      // entrada: as letras caem do alto, uma a uma, e quicam
      if (!l.entered) {
        if (rm || instant || S.t > l.delay) {
          l.entered = true
          if (!rm && !instant) {
            l.off.set(0, 4.5 * s, 1.8 * s)
            l.vel.set(0, -2 * s, 0)
            l.rotV.set(4, 0, (Math.random() - 0.5) * 6)
          }
        } else {
          m.visible = false
          continue
        }
      }
      m.visible = true
      const acc = new THREE.Vector3()
      // mola + amortecimento
      acc.addScaledVector(l.off, -140).addScaledVector(l.vel, -10)
      // o cursor empurra
      if (hasMouse && !rm) {
        const px = l.rest.x + l.off.x
        const py = l.rest.y + l.off.y + 0.35 * s
        const dx = px - hit.x
        const dy = py - hit.y
        const d = Math.hypot(dx, dy)
        const R = 0.85 * s
        if (d < R) {
          const f = (1 - d / R) ** 2 * 260 * s
          acc.x += (dx / (d || 1)) * f
          acc.y += (dy / (d || 1)) * f
          acc.z += f * 0.7
          l.rotV.z += (dx > 0 ? -1 : 1) * f * 0.02 * dt * 60
          l.rotV.x += f * 0.01 * dt * 60
          if (f > 40 * s && state.clock.elapsedTime - S.lastBoing > 0.18) {
            S.lastBoing = state.clock.elapsedTime
            sound.boing(0.4 + Math.random() * 0.3)
          }
        }
      }
      l.vel.addScaledVector(acc, dt)
      l.off.addScaledVector(l.vel, dt)
      // rotação e achatamento também com mola
      l.rotV.addScaledVector(l.rot, -90 * dt).multiplyScalar(1 - Math.min(1, 7 * dt))
      l.rot.addScaledVector(l.rotV, dt)
      l.sqV += (-l.sq * 220 - l.sqV * 11) * dt
      l.sq += l.sqV * dt
      const sq = THREE.MathUtils.clamp(l.sq, -0.5, 0.5)
      m.position.set(l.rest.x + l.off.x, l.rest.y + l.off.y, l.rest.z + l.off.z)
      m.rotation.set(l.rot.x * 0.25, l.rot.y, l.rot.z * 0.3)
      m.scale.set(s * (1 + sq * 0.6), s * (1 - sq), s * (1 + sq * 0.6))
    }
  })

  return letters.map((l) => (
    <mesh
      key={l.i}
      ref={(el) => (meshes.current[l.i] = el)}
      geometry={l.geo}
      material={material}
      visible={false}
      onClick={(e) => {
        e.stopPropagation()
        l.vel.y += 9 * st.current.s
        l.rotV.y += 16
        l.sqV -= 6
        sound.boing(0.9)
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    />
  ))
}
