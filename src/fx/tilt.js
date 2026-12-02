// "Holograma": inclinação do celular (giroscópio) ou posição do mouse,
// normalizada em -1..1. Lida por todas as cenas 3D (câmera de janela) e pelo CSS
// (variáveis --tx/--ty no <html>, usadas no brilho holográfico dos cards).

export const tilt = { x: 0, y: 0, tx: 0, ty: 0, source: 'none', granted: false }

const clamp = (v) => Math.max(-1, Math.min(1, v))
let base = null

function onOrientation(e) {
  if (e.beta == null || e.gamma == null) return
  // gira os eixos conforme a orientação da tela
  const angle = (screen.orientation?.angle ?? window.orientation ?? 0) | 0
  let b = e.beta
  let g = e.gamma
  if (angle === 90) [b, g] = [-g, b]
  else if (angle === -90 || angle === 270) [b, g] = [g, -b]
  else if (angle === 180) [b, g] = [-b, -g]
  // o "centro" acompanha devagar o jeito que a pessoa segura o celular
  if (!base) base = { b, g }
  base.b += (b - base.b) * 0.006
  base.g += (g - base.g) * 0.006
  tilt.tx = clamp(-(g - base.g) / 22)
  tilt.ty = clamp((b - base.b) / 22)
  tilt.source = 'gyro'
}

function onPointer(e) {
  if (tilt.source === 'gyro' || e.pointerType === 'touch') return
  tilt.tx = (e.clientX / innerWidth) * 2 - 1
  tilt.ty = -((e.clientY / innerHeight) * 2 - 1)
  tilt.source = 'mouse'
}

/** O iPhone pede permissão (em resposta a um toque) para ler o giroscópio. */
export const needsPermission = () =>
  typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function'

export const isTouch = () => window.matchMedia('(hover: none)').matches

export async function enableGyro() {
  try {
    if (needsPermission()) {
      const r = await DeviceOrientationEvent.requestPermission()
      if (r !== 'granted') return false
    }
    window.addEventListener('deviceorientation', onOrientation)
    tilt.granted = true
    return true
  } catch {
    return false
  }
}

let started = false
export function startTilt() {
  if (started) return
  started = true
  window.addEventListener('pointermove', onPointer, { passive: true })
  // Android e afins: funciona direto
  if (!needsPermission() && 'DeviceOrientationEvent' in window) enableGyro()
  const root = document.documentElement
  const loop = () => {
    // suavização
    tilt.x += (tilt.tx - tilt.x) * 0.12
    tilt.y += (tilt.ty - tilt.y) * 0.12
    root.style.setProperty('--tx', tilt.x.toFixed(3))
    root.style.setProperty('--ty', tilt.y.toFixed(3))
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}
