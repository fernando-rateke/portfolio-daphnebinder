import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { StudioLights, roundedRectGeometry, prepTextures } from './shared.jsx'
import { sound } from '../fx/sound.js'

/*
 * Celulares 3D com as telas dos apps. Clique num celular: ele voa para a frente e
 * vira um protótipo navegável — toque na tela para avançar (a tela desliza como
 * num app de verdade), e clique fora para devolver o celular para a fileira.
 */

const PW = 1.0
const PH = 2.12
const SW = 0.92
const SH = 1.98

const screenVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
// transição de tela: a nova entra pela direita empurrando a antiga (ou ao contrário)
const screenFragment = /* glsl */ `
  uniform sampler2D uA;
  uniform sampler2D uB;
  uniform float uMix;
  uniform float uDir;
  varying vec2 vUv;
  void main() {
    float m = uMix;
    vec3 c;
    float shade = 1.0;
    if (uDir > 0.0) {
      // próxima: a nova entra pela direita
      if (vUv.x > 1.0 - m) { c = texture2D(uB, vec2(vUv.x - (1.0 - m), vUv.y)).rgb; }
      else { c = texture2D(uA, vec2(vUv.x + m, vUv.y)).rgb; shade = 1.0 - 0.25 * m; }
    } else {
      // anterior: a nova entra pela esquerda
      if (vUv.x < m) { c = texture2D(uB, vec2(vUv.x + (1.0 - m), vUv.y)).rgb; }
      else { c = texture2D(uA, vec2(vUv.x - m, vUv.y)).rgb; shade = 1.0 - 0.25 * m; }
    }
    gl_FragColor = vec4(c * shade, 1.0);
    #include <colorspace_fragment>
  }
`

function Phone({ tex, i, n, flip, ui }) {
  const ref = useRef()
  const inner = useRef()
  const screen = useMemo(() => roundedRectGeometry(SW, SH, 0.1), [])
  const frameMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#1d1c22', roughness: 0.25, metalness: 0.4, clearcoat: 1 }), [])
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: screenVertex,
        fragmentShader: screenFragment,
        uniforms: { uA: { value: tex[i] }, uB: { value: tex[i] }, uMix: { value: 0 }, uDir: { value: 1 } },
      }),
    [tex, i],
  )
  const st = useRef({ cur: i, mix: 1, pos: new THREE.Vector3(), rotY: 0, scale: 1 })
  const off = i - (n - 1) / 2
  const rest = useMemo(() => ({ pos: new THREE.Vector3(off * 1.28, 0, -Math.abs(off) * 0.55), rotY: -off * 0.22 }), [off])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const u = ui.current
    const focused = u.focus === i
    const other = u.focus !== null && !focused
    // alvo: na fileira, em foco (na frente) ou afastado
    const tp = focused ? new THREE.Vector3(0, 0, 0.85) : other ? rest.pos.clone().add(new THREE.Vector3(rest.pos.x * 0.5, 0, -1.6)) : rest.pos
    const k = Math.min(1, dt * 5)
    st.current.pos.lerp(tp, k)
    st.current.rotY += ((focused ? 0 : rest.rotY) - st.current.rotY) * k
    if (ref.current) {
      ref.current.position.copy(st.current.pos)
      ref.current.position.y += focused ? 0 : Math.sin(t * 1.1 + i * 0.9) * 0.08
      ref.current.rotation.y = st.current.rotY
    }
    if (inner.current) {
      // giro 360° escalonado quando o projeto troca
      const local = THREE.MathUtils.clamp((t - flip.current.at - i * 0.08) / 0.9, 0, 1)
      const e = 1 - Math.pow(1 - local, 3)
      inner.current.rotation.y = (1 - e) * -Math.PI * 2
    }
    // navegação: a tela desliza para a próxima
    const S = st.current
    const want = focused ? u.screen : i
    if (want !== S.cur && S.mix >= 1) {
      mat.uniforms.uDir.value = u.dir ?? 1
      mat.uniforms.uA.value = tex[S.cur]
      mat.uniforms.uB.value = tex[want]
      S.cur = want
      S.mix = 0
    }
    if (S.mix < 1) {
      S.mix = Math.min(1, S.mix + dt / 0.45)
      const e = 1 - Math.pow(1 - S.mix, 3)
      mat.uniforms.uMix.value = e
      if (S.mix >= 1) {
        mat.uniforms.uA.value = tex[S.cur]
        mat.uniforms.uMix.value = 0
      }
    }
  })

  return (
    <group ref={ref}>
      <group ref={inner}>
        <RoundedBox args={[PW, PH, 0.09]} radius={0.04} smoothness={4} material={frameMat} />
        <mesh
          geometry={screen}
          material={mat}
          position={[0, 0, 0.047]}
          onClick={(e) => {
            e.stopPropagation()
            const u = ui.current
            if (u.focus !== i) {
              u.focus = i
              u.screen = i
              u.onChange?.(u)
              sound.whoosh()
            } else {
              // toque à esquerda volta, à direita avança
              const back = e.uv && e.uv.x < 0.33
              u.dir = back ? -1 : 1
              u.screen = (u.screen + u.dir + tex.length) % tex.length
              u.onChange?.(u)
              sound.pop()
            }
          }}
          onPointerOver={() => (document.body.style.cursor = 'pointer')}
          onPointerOut={() => (document.body.style.cursor = '')}
        />
        {/* câmera / notch */}
        <mesh position={[0, SH / 2 - 0.06, 0.05]}>
          <capsuleGeometry args={[0.022, 0.12, 4, 12]} />
          <meshBasicMaterial color="#0b0b0e" />
        </mesh>
      </group>
    </group>
  )
}

export default function PhonesScene({ screens, projectId, onFocus }) {
  const gl = useThree((s) => s.gl)
  const size = useThree((s) => s.size)
  const tex = useTexture(screens)
  prepTextures(tex, gl)
  const rig = useRef()
  const flip = useRef({ at: -10 })
  const clock = useThree((s) => s.clock)
  const ui = useRef({ focus: null, screen: 0, onChange: null })
  ui.current.onChange = (u) => onFocus?.(u.focus, u.screen)

  useEffect(() => {
    flip.current.at = clock.elapsedTime
    ui.current.focus = null
    onFocus?.(null, 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, clock])

  const mobile = size.width < 640
  useFrame((state, dt) => {
    if (!rig.current) return
    const k = Math.min(1, dt * 3)
    const f = ui.current.focus !== null ? 0.35 : 1
    rig.current.rotation.y += (state.pointer.x * 0.35 * f - rig.current.rotation.y) * k
    rig.current.rotation.x += (-state.pointer.y * 0.15 * f - rig.current.rotation.x) * k
    state.camera.position.z = mobile ? 6.6 : 4.7
  })

  return (
    <>
      <StudioLights intensity={0.9} />
      {/* clique no vazio: devolve o celular */}
      <mesh
        position={[0, 0, -3]}
        onClick={() => {
          if (ui.current.focus === null) return
          ui.current.focus = null
          ui.current.onChange?.(ui.current)
          sound.whoosh()
        }}
      >
        <planeGeometry args={[40, 40]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <group ref={rig}>
        {tex.map((t, i) => (
          <Phone key={i} tex={tex} i={i} n={tex.length} flip={flip} ui={ui} />
        ))}
      </group>
    </>
  )
}
