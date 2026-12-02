import { useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { prepTextures, bentPlane } from './shared.jsx'

/*
 * Mural infinito da Manu: os posts numa espiral 3D (como uma escada em caracol).
 * A rolagem da página gira a espiral e os posts sobem; dá para arrastar também.
 * As posições "dão a volta" na vertical, então a espiral nunca acaba.
 */

const RADIUS = 3.7
const STEP_A = 0.47 // giro entre um post e o próximo
const STEP_Y = 0.21 // subida entre um post e o próximo
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Post({ tex, i, total, ctrl, onOpen }) {
  const img = tex.image
  const h = 1.85
  const w = h * (img.width / img.height)
  const geo = useMemo(() => bentPlane(w, h, RADIUS, 24), [w])
  const ref = useRef()
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.FrontSide }), [tex])
  const [hover, setHover] = useState(false)
  const H = total * STEP_Y

  useFrame((_, dt) => {
    const c = ctrl.current
    // três fios intercalados (como uma escada tripla), para a frente ficar sempre cheia
    const a = i * STEP_A + (i % 3) * ((Math.PI * 2) / 3) + c.rot
    // sobe com o giro e dá a volta (infinito)
    let y = i * STEP_Y + c.rot * (STEP_Y / STEP_A)
    y = ((((y + H / 2) % H) + H) % H) - H / 2
    const g = ref.current
    if (!g) return
    // cada post num raio levemente diferente: vizinhos nunca ficam no mesmo plano
    const r = RADIUS + (i % 3) * 0.09 + (Math.floor(i / 3) % 2) * 0.045
    g.position.set(Math.sin(a) * r, -y, Math.cos(a) * r)
    g.rotation.y = a
    // some nas pontas de cima e de baixo, e escurece atrás
    const edge = 1 - THREE.MathUtils.smoothstep(Math.abs(y), H / 2 - 1.2, H / 2)
    const front = (Math.cos(a) + 1) / 2
    // escurece (em vez de ficar transparente) para não haver problema de ordem de desenho
    mat.color.setScalar(edge * (0.45 + 0.55 * front))
    const s = hover ? 1.08 : 1
    g.scale.lerp(new THREE.Vector3(s, s, s), Math.min(1, dt * 8))
  })

  return (
    <group ref={ref}>
      <mesh
        geometry={geo}
        material={mat}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHover(true)
          document.body.style.cursor = 'zoom-in'
        }}
        onPointerOut={() => {
          setHover(false)
          document.body.style.cursor = ''
        }}
        onClick={(e) => {
          e.stopPropagation()
          if (ctrl.current.moved < 6) onOpen(i)
        }}
      />
    </group>
  )
}

export default function SpiralScene({ posts, ctrl, onOpen }) {
  const gl = useThree((s) => s.gl)
  const tex = useTexture(posts)
  prepTextures(tex, gl)
  // três voltas de posts para a espiral ficar cheia
  const list = useMemo(() => [...tex, ...tex, ...tex], [tex])
  const last = useRef(window.scrollY)

  useFrame((state, dt) => {
    const c = ctrl.current
    const rm = reduced()
    // rolagem da página gira a espiral
    const y = window.scrollY
    if (!rm) c.target += (y - last.current) * 0.0032
    last.current = y
    if (!c.dragging && !rm) c.target += dt * 0.06
    c.rot += (c.target - c.rot) * Math.min(1, dt * 4)
    state.camera.lookAt(0, 0, 0)
  })

  return (
    <group rotation={[0.08, 0, 0]} position={[0, -0.35, 0]}>
      {list.map((t, i) => (
        <Post key={i} tex={t} i={i} total={list.length} ctrl={ctrl} onOpen={(k) => onOpen(k % tex.length)} />
      ))}
    </group>
  )
}
