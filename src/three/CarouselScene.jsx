import { useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { bentPlane, prepTextures } from './shared.jsx'

const RADIUS = 5.4

// board com shader: ondula e separa as cores com a velocidade do giro, brilha no hover
const boardVertex = /* glsl */ `
  uniform float uVel;
  uniform float uHover;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += sin(uv.y * 3.14159) * uVel * 0.25;
    p.z += sin(uv.x * 6.2831 + uVel * 4.0) * uVel * 0.03;
    p.z += uHover * 0.08 * sin(uv.y * 3.14159) * sin(uv.x * 3.14159);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`
const boardFragment = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uVel;
  uniform float uHover;
  varying vec2 vUv;
  void main() {
    vec2 off = vec2(uVel * 0.012, 0.0);
    vec2 uv = (vUv - 0.5) * (1.0 - 0.04 * uHover) + 0.5;
    vec3 c = vec3(texture2D(uTex, uv + off).r, texture2D(uTex, uv).g, texture2D(uTex, uv - off).b);
    c += uHover * 0.06;
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`

function Board({ tex, angle, index, onOpen, drag, motion }) {
  const img = tex.image
  const w = 2.9
  const h = Math.min(3.05, w * (img.height / img.width))
  const geo = useMemo(() => bentPlane(w, h, RADIUS, 40), [w, h])
  const ref = useRef()
  const [hover, setHover] = useState(false)
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: boardVertex,
        fragmentShader: boardFragment,
        uniforms: { uTex: { value: tex }, uVel: { value: 0 }, uHover: { value: 0 } },
      }),
    [tex],
  )
  useFrame((_, dt) => {
    if (!ref.current) return
    const s = hover ? 1.06 : 1
    ref.current.scale.lerp(new THREE.Vector3(s, s, s), Math.min(1, dt * 8))
    mat.uniforms.uVel.value = motion.current.vel
    mat.uniforms.uHover.value += ((hover ? 1 : 0) - mat.uniforms.uHover.value) * Math.min(1, dt * 6)
  })
  return (
    <group rotation={[0, angle, 0]}>
      <group ref={ref} position={[0, 0, RADIUS]}>
        <mesh
          geometry={geo}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHover(true)
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            setHover(false)
            document.body.style.cursor = ''
          }}
          onClick={(e) => {
            e.stopPropagation()
            if (drag.current.moved < 6) onOpen(index)
          }}
        >
          <primitive object={mat} attach="material" />
        </mesh>
        {/* reflexo no chão */}
        <mesh geometry={geo} position={[0, -h - 0.08, 0]} scale={[1, -1, 1]}>
          <meshBasicMaterial map={tex} transparent opacity={0.1} side={THREE.FrontSide} toneMapped={false} depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * Carrossel 3D com os boards de Twitch.
 * `drag` é um ref compartilhado com o container DOM: { target, moved }.
 */
export default function CarouselScene({ items, drag, onOpen, onIndex }) {
  const gl = useThree((s) => s.gl)
  const size = useThree((s) => s.size)
  const tex = useTexture(items.map((i) => i.src))
  prepTextures(tex, gl)
  const group = useRef()
  const cur = useRef(0)
  const last = useRef(-1)
  const step = (Math.PI * 2) / items.length
  const mobile = size.width < 700
  const motion = useRef({ vel: 0 })
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  useFrame((state, dt) => {
    const d = drag.current
    if (!d.dragging) d.target -= dt * 0.12 // auto-rotação lenta
    const prev = cur.current
    cur.current += (d.target - cur.current) * Math.min(1, dt * 5)
    const v = reduced ? 0 : THREE.MathUtils.clamp((cur.current - prev) / Math.max(dt, 1e-3), -3, 3)
    motion.current.vel += (v - motion.current.vel) * 0.15
    if (group.current) {
      group.current.rotation.y = cur.current
      group.current.rotation.x = 0.06 + state.pointer.y * 0.04
    }
    // índice do board de frente
    const idx = ((Math.round(-cur.current / step) % items.length) + items.length) % items.length
    if (idx !== last.current) {
      last.current = idx
      onIndex?.(idx)
    }
    state.camera.position.z = mobile ? 17 : 12.6
    state.camera.lookAt(0, 0.2, 0)
  })

  return (
    <group ref={group} position={[0, 0.35, 0]}>
      {items.map((it, i) => (
        <Board key={it.src} tex={tex[i]} angle={i * step} index={i} onOpen={onOpen} drag={drag} motion={motion} />
      ))}
    </group>
  )
}
