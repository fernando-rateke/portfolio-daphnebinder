import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { StudioLights, prepTextures } from './shared.jsx'
import { sound } from '../fx/sound.js'

/*
 * Mídia kit como revista 3D: cada folha tem frente e verso; as folhas giram em
 * torno da lombada com curvatura de papel (a ponta "atrasa" na primeira metade do
 * giro e "adianta" na segunda), calculada por segmentos para o papel não esticar.
 */

const SEG = 36
const H = 3.1

/** Contracapa: página final com o nome do kit (desenhada num canvas). */
function endTexture(name, aspect) {
  const c = document.createElement('canvas')
  c.height = 1024
  c.width = Math.round(1024 * aspect)
  const g = c.getContext('2d')
  g.fillStyle = '#f3cef0'
  g.fillRect(0, 0, c.width, c.height)
  g.fillStyle = '#1a1a1a'
  g.textAlign = 'center'
  const u = Math.min(c.width, c.height)
  g.font = `600 ${Math.round(u * 0.045)}px "Baloo 2", system-ui`
  g.globalAlpha = 0.6
  g.fillText('MÍDIA KIT', c.width / 2, c.height * 0.4)
  g.globalAlpha = 1
  g.font = `800 ${Math.round(u * 0.12)}px "Baloo 2", system-ui`
  g.fillText(name, c.width / 2, c.height * 0.53)
  g.font = `600 ${Math.round(u * 0.038)}px "Baloo 2", system-ui`
  g.globalAlpha = 0.65
  g.fillText('design by Daphne Binder · since 2015', c.width / 2, c.height * 0.63)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function Leaf({ front, back, w, index, total, state }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, H, SEG, 1)
    g.translate(w / 2, 0, 0) // lombada em x = 0
    return g
  }, [w])
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo])
  const backMap = useMemo(() => {
    if (!back) return null
    const t = back.clone()
    t.wrapS = THREE.RepeatWrapping
    t.repeat.x = -1 // espelha para ler certo pelo verso
    t.needsUpdate = true
    return t
  }, [back])
  const mats = useMemo(
    () => [
      new THREE.MeshStandardMaterial({ map: front, roughness: 0.55, side: THREE.FrontSide }),
      new THREE.MeshStandardMaterial({ map: backMap, color: backMap ? '#ffffff' : '#f3cef0', roughness: 0.6, side: THREE.BackSide }),
    ],
    [front, backMap],
  )
  const p = useRef(0)

  useFrame((_, dt) => {
    // quanto esta folha já virou (0 = à direita, 1 = à esquerda)
    const target = state.current.page > index ? 1 : 0
    p.current += (target - p.current) * Math.min(1, dt * 4.2)
    const t = p.current
    const pos = geo.attributes.position
    const A = t * Math.PI
    const curl = Math.sin(t * Math.PI) * 0.9
    const dx = w / SEG
    // percorre a folha da lombada até a ponta, girando cada segmento um pouco mais (ou menos)
    for (let row = 0; row < 2; row++) {
      let x = 0
      let z = 0
      for (let i = 0; i <= SEG; i++) {
        const k = row * (SEG + 1) + i
        const u = i / SEG
        const a = A - curl * u * u * (t < 0.5 ? 1 : -0.35)
        if (i > 0) {
          x += Math.cos(a) * dx
          z += Math.sin(a) * dx
        }
        pos.array[k * 3] = x
        pos.array[k * 3 + 1] = base[k * 3 + 1]
        pos.array[k * 3 + 2] = z
      }
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
    // pilhas: folhas da direita na ordem, as da esquerda invertidas
    const g = mesh.current
    if (g) g.position.z = (t > 0.5 ? index : total - index) * 0.004
  })
  const mesh = useRef()
  return (
    <group ref={mesh}>
      <mesh geometry={geo} material={mats[0]} castShadow />
      <mesh geometry={geo} material={mats[1]} />
    </group>
  )
}

export default function KitBook({ kit, page, onPages }) {
  const gl = useThree((s) => s.gl)
  const tex = useTexture(kit.images)
  prepTextures(tex, gl)
  const aspect = tex[0].image.width / tex[0].image.height
  const w = H * aspect
  const end = useMemo(() => endTexture(kit.name, aspect), [kit.name, aspect])
  // faces: imagens + contracapa; folha k = (face 2k, face 2k+1)
  const faces = [...tex, end]
  const leaves = []
  for (let k = 0; k < faces.length; k += 2) leaves.push([faces[k], faces[k + 1] ?? null])
  const state = useRef({ page: 0 })
  state.current.page = page
  useEffect(() => onPages(leaves.length), [leaves.length, onPages])
  useEffect(() => {
    if (page > 0) sound.whoosh()
  }, [page])

  const book = useRef()
  const fly = useRef(0)
  const viewport = useThree((s) => s.viewport)
  // a revista aberta (duas páginas) cabe na tela
  const fit = Math.min(1, (viewport.width * 0.9) / (2 * w), (viewport.height * 0.86) / H)
  useFrame((st, dt) => {
    fly.current = Math.min(1, fly.current + dt / 1.1)
    const e = 1 - Math.pow(1 - fly.current, 4)
    const g = book.current
    if (!g) return
    // fechada: centraliza a capa; aberta: centraliza a lombada
    const open = page > 0 && page < leaves.length ? 1 : page >= leaves.length ? 2 : 0
    const cx = (open === 0 ? -w / 2 : open === 2 ? w / 2 : 0) * fit
    g.position.x += (cx - g.position.x) * Math.min(1, dt * 4)
    // voa de baixo, girando, até a câmera
    g.scale.setScalar(fit)
    g.position.y = (1 - e) * -5
    g.position.z = (1 - e) * -6
    g.rotation.set(-0.32 * e - (1 - e) * 1.2 + st.pointer.y * 0.06, (1 - e) * 0.9 + st.pointer.x * 0.12, (1 - e) * -0.4)
  })

  return (
    <>
      <StudioLights intensity={1.05} />
      <group ref={book}>
        {leaves.map(([f, b], i) => (
          <Leaf key={i} front={f} back={b} w={w} index={i} total={leaves.length} state={state} />
        ))}
      </group>
    </>
  )
}
