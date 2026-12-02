import { useMemo } from 'react'
import * as THREE from 'three'

// Adesivos 3D "fofinhos" (puffy stickers): formas extrudadas com chanfro grande,
// como adesivos de vinil inflados — no lugar das formas genéricas (cubo, toro…).

function star(points = 5, outer = 1, inner = 0.5, round = 0.18) {
  const s = new THREE.Shape()
  const n = points * 2
  const pts = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.PI / 2
    const r = i % 2 ? inner : outer
    pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r))
  }
  // cantos arredondados: corta cada vértice e usa uma curva no lugar
  for (let i = 0; i < n; i++) {
    const p = pts[i]
    const prev = pts[(i - 1 + n) % n]
    const next = pts[(i + 1) % n]
    const a = p.clone().lerp(prev, round)
    const b = p.clone().lerp(next, round)
    if (i === 0) s.moveTo(a.x, a.y)
    else s.lineTo(a.x, a.y)
    s.quadraticCurveTo(p.x, p.y, b.x, b.y)
  }
  s.closePath()
  return s
}

function sparkle(r = 1, pinch = 0.22) {
  const s = new THREE.Shape()
  s.moveTo(0, r)
  for (let i = 0; i < 4; i++) {
    const a1 = Math.PI / 2 - (i * Math.PI) / 2
    const a2 = a1 - Math.PI / 2
    const mid = (a1 + a2) / 2
    s.quadraticCurveTo(Math.cos(mid) * r * pinch, Math.sin(mid) * r * pinch, Math.cos(a2) * r, Math.sin(a2) * r)
  }
  return s
}

function heart() {
  const s = new THREE.Shape()
  s.moveTo(0, -0.9)
  s.bezierCurveTo(-0.15, -0.72, -1, -0.25, -1, 0.25)
  s.bezierCurveTo(-1, 0.72, -0.58, 0.95, -0.28, 0.95)
  s.bezierCurveTo(-0.1, 0.95, 0, 0.8, 0, 0.66)
  s.bezierCurveTo(0, 0.8, 0.1, 0.95, 0.28, 0.95)
  s.bezierCurveTo(0.58, 0.95, 1, 0.72, 1, 0.25)
  s.bezierCurveTo(1, -0.25, 0.15, -0.72, 0, -0.9)
  return s
}

const SHAPES = { star, sparkle, heart }

export function usePuffyGeometry(kind) {
  return useMemo(() => {
    const shape = SHAPES[kind]()
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.28,
      bevelSize: 0.16,
      bevelSegments: 10,
      curveSegments: 28,
    })
    g.center()
    g.computeVertexNormals()
    return g
  }, [kind])
}

export const puffyMaterials = () => ({
  pink: new THREE.MeshPhysicalMaterial({ color: '#f39be9', roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.4, sheenColor: new THREE.Color('#ffffff') }),
  lilac: new THREE.MeshPhysicalMaterial({ color: '#c8a2f5', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }),
  ink: new THREE.MeshPhysicalMaterial({ color: '#1f1e24', roughness: 0.25, clearcoat: 1 }),
  white: new THREE.MeshPhysicalMaterial({ color: '#fff7fe', roughness: 0.22, clearcoat: 1 }),
  chrome: new THREE.MeshPhysicalMaterial({ color: '#f3cef0', roughness: 0.08, metalness: 0.9, clearcoat: 1 }),
})

/** Materiais holográficos (iridescentes) da identidade: rosa, lilás, branco, cromado, grafite. */
export function holoMaterials() {
  const holo = (color, extra = {}) =>
    new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.18,
      metalness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      iridescence: 1,
      iridescenceIOR: 1.6,
      iridescenceThicknessRange: [180, 820],
      ...extra,
    })
  return {
    holoPink: holo('#f39be9'),
    holoLilac: holo('#c8a2f5'),
    holoWhite: holo('#fff7fe', { roughness: 0.12 }),
    chrome: new THREE.MeshPhysicalMaterial({ color: '#f3cef0', roughness: 0.06, metalness: 0.95, clearcoat: 1, iridescence: 0.6 }),
    ink: new THREE.MeshPhysicalMaterial({ color: '#1f1e24', roughness: 0.22, clearcoat: 1 }),
    rim: holo('#f39be9', { metalness: 0.35, roughness: 0.14, iridescenceThicknessRange: [250, 950] }),
    letters: new THREE.MeshPhysicalMaterial({
      color: '#1f1e24',
      roughness: 0.17,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      sheen: 1,
      sheenColor: new THREE.Color('#f39be9'),
      sheenRoughness: 0.35,
      iridescence: 0.35,
      iridescenceIOR: 1.4,
    }),
  }
}


export default function Puffy({ kind = 'star', material, ...props }) {
  const geo = usePuffyGeometry(kind)
  return <mesh geometry={geo} material={material} {...props} />
}
