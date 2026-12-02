import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { StudioLights } from './shared.jsx'
import { sound } from '../fx/sound.js'

/*
 * Artificers (arquivos para impressão 3D): o logo é "impresso" camada por camada
 * numa mesa de impressora — o bico corre em zigue-zague em cada camada — e no fim
 * a peça metálica se levanta e gira para a câmera. Clique para imprimir de novo.
 * As camadas são planos empilhados com o logo recortado (alfa a partir do brilho).
 */

const LAYERS = 46
const DEPTH = 0.34
const PRINT_TIME = 4.2
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function useLogoMask(src) {
  const [tex, setTex] = useState(null)
  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = img.width
      c.height = img.height
      const g = c.getContext('2d')
      g.drawImage(img, 0, 0)
      const d = g.getImageData(0, 0, c.width, c.height)
      // fundo escuro vira transparente; o logo claro vira prata
      for (let i = 0; i < d.data.length; i += 4) {
        const l = (d.data[i] + d.data[i + 1] + d.data[i + 2]) / 3
        const a = THREE.MathUtils.clamp((l - 60) / 60, 0, 1)
        d.data[i] = d.data[i + 1] = d.data[i + 2] = 200 + a * 40
        d.data[i + 3] = a * 255
      }
      g.putImageData(d, 0, 0)
      const t = new THREE.CanvasTexture(c)
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 8
      setTex({ t, aspect: img.width / img.height })
    }
    img.src = src
  }, [src])
  return tex
}

export default function PrintScene({ src }) {
  const gl = useThree((s) => s.gl)
  const mask = useLogoMask(src)
  const piece = useRef()
  const nozzle = useRef()
  const layers = useRef([])
  const st = useRef({ t: -0.6, running: false, done: false })
  const clip = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), [])

  useEffect(() => {
    gl.localClippingEnabled = true
  }, [gl])

  const mats = useMemo(() => {
    if (!mask) return null
    const base = { map: mask.t, alphaTest: 0.5, side: THREE.DoubleSide }
    return {
      done: new THREE.MeshStandardMaterial({ ...base, color: '#d8d8de', metalness: 0.75, roughness: 0.32 }),
      active: new THREE.MeshStandardMaterial({ ...base, color: '#ffffff', emissive: new THREE.Color('#f39be9'), emissiveIntensity: 0.9, clippingPlanes: [clip] }),
      bed: new THREE.MeshStandardMaterial({ color: '#232229', roughness: 0.6, metalness: 0.2 }),
    }
  }, [mask, clip])

  const grid = useMemo(() => {
    const g = new THREE.GridHelper(5, 20, '#f39be9', '#3a3842')
    g.material.transparent = true
    g.material.opacity = 0.5
    return g
  }, [])

  // começa quando aparece na tela
  useEffect(() => {
    const el = gl.domElement
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !st.current.running && !st.current.done) {
        st.current.running = true
        if (reduced()) st.current.t = PRINT_TIME + 2
      }
    })
    io.observe(el)
    return () => io.disconnect()
  }, [gl])

  useFrame((state, dt) => {
    if (!mats || !piece.current) return
    const S = st.current
    if (S.running) S.t += Math.min(dt, 1 / 30)
    const w = 2.15 * mask.aspect
    const h = 2.15
    const p = THREE.MathUtils.clamp(S.t / PRINT_TIME, 0, 1)
    const current = Math.floor(p * LAYERS)
    const within = p * LAYERS - current
    layers.current.forEach((m, i) => {
      if (!m) return
      m.visible = i < current || (i === current && p < 1)
      m.material = i === current && p < 1 ? mats.active : mats.done
    })
    // bico: avança da esquerda para a direita e faz zigue-zague na profundidade
    const nx = -w / 2 + within * w
    const tri = Math.abs(((within * 14) % 2) - 1)
    const nz = -h / 2 + tri * h
    clip.constant = nx // a camada ativa aparece até onde o bico já passou
    if (nozzle.current) {
      nozzle.current.visible = p < 1 && S.t > 0
      nozzle.current.position.set(nx, (current / LAYERS) * DEPTH + 0.32, nz)
    }
    // depois de impressa: levanta, vira para a câmera e gira devagar
    const after = THREE.MathUtils.clamp((S.t - PRINT_TIME - 0.3) / 1.4, 0, 1)
    const e = after < 0.5 ? 4 * after ** 3 : 1 - Math.pow(-2 * after + 2, 3) / 2
    if (after > 0 && !S.done) {
      S.done = true
      sound.plim()
    }
    piece.current.rotation.x = -Math.PI / 2 + e * (Math.PI / 2 - 0.12)
    piece.current.position.y = e * 1.05
    piece.current.rotation.y = e * Math.sin(state.clock.elapsedTime * 0.8) * 0.5
    grid.position.y = -e * 0.4
    grid.material.opacity = 0.5 * (1 - e * 0.7)
  })

  if (!mats) return null
  const w = 2.15 * mask.aspect
  const h = 2.15
  return (
    <>
      <StudioLights intensity={1.1} />
      <group
        rotation={[0.42, 0, 0]}
        position={[0, -0.45, 0]}
        onClick={(e) => {
          e.stopPropagation()
          st.current = { t: -0.2, running: true, done: false }
        }}
      >
        <primitive object={grid} />
        <group ref={piece}>
          {Array.from({ length: LAYERS }).map((_, i) => (
            <mesh key={i} ref={(el) => (layers.current[i] = el)} position={[0, 0, (i / LAYERS) * DEPTH]} material={mats.done} visible={false}>
              <planeGeometry args={[w, h]} />
            </mesh>
          ))}
        </group>
        {/* bico da impressora */}
        <group ref={nozzle} visible={false}>
          <mesh position={[0, 0.06, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.06, 0.14, 24]} />
            <meshStandardMaterial color="#f3cef0" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.26, 0]}>
            <boxGeometry args={[0.34, 0.26, 0.3]} />
            <meshStandardMaterial color="#1f1e24" roughness={0.4} />
          </mesh>
          <pointLight color="#f39be9" intensity={2} distance={1.2} position={[0, 0, 0]} />
        </group>
      </group>
    </>
  )
}
