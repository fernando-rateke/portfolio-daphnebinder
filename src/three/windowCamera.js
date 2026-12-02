import * as THREE from 'three'
import { tilt } from '../fx/tilt.js'

/**
 * Câmera de "janela" (perspectiva fora do eixo, head-coupled perspective):
 * o olho anda conforme a inclinação, mas o plano z = 0 continua preso à tela.
 * Assim o que está em z > 0 parece sair da tela e o que está em z < 0 parece
 * estar lá dentro, como num holograma.
 *
 * @param amount  quanto o olho anda (fração da largura/altura visível)
 */
export function updateWindowCamera(state, { distance = 9, fov = 35, amount = 0.22 } = {}) {
  const cam = state.camera
  const { width, height } = state.size
  const H = 2 * distance * Math.tan(THREE.MathUtils.degToRad(fov / 2))
  const W = H * (width / height)
  const k = tilt.source === 'gyro' ? amount : amount * 0.7
  const ex = tilt.x * W * k
  const ey = tilt.y * H * k
  cam.position.set(ex, ey, distance)
  cam.rotation.set(0, 0, 0)
  cam.updateMatrixWorld()
  const near = 0.1
  const far = 100
  const f = near / distance
  cam.projectionMatrix.makePerspective((-W / 2 - ex) * f, (W / 2 - ex) * f, (H / 2 - ey) * f, (-H / 2 - ey) * f, near, far)
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  return { W, H }
}

/** Converte um ponto da tela (px, relativo ao canvas) para o plano z = 0. */
export function pxToWorld(x, y, size, W, H) {
  return [(x / size.width - 0.5) * W, (0.5 - y / size.height) * H]
}
