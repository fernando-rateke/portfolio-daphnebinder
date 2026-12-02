// Estado compartilhado entre o DOM e o palco WebGL (um único canvas fixo).
// Sem React aqui: o palco lê tudo a cada quadro, os componentes só registram.

const listeners = new Set()
const emit = () => listeners.forEach((l) => l())

export const gl = {
  /** WebGL disponível e o palco montado */
  on: false,
  /** imagens do DOM espelhadas no WebGL: id -> { el, src, opts } */
  planes: new Map(),
  version: 0,
  /** transição compartilhada (imagem que "voa" de uma página para a outra) */
  transition: null, // { src, rect, t: 0 }
  leaving: false,
  /** prévia que segue o mouse no índice de trabalhos */
  preview: { src: null, visible: false, rect: null },
  /** posição do mouse em px da tela */
  mouse: { x: -999, y: -999 },
  /** pedidos para o Totoro (pulo, aceno) */
  guide: { poke: 0 },
}

let nextId = 1
export function registerPlane(el, src, opts = {}) {
  const id = nextId++
  gl.planes.set(id, { id, el, src, opts })
  gl.version++
  emit()
  return () => {
    gl.planes.delete(id)
    gl.version++
    emit()
  }
}

export function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export const getVersion = () => gl.version

export function setGLOn(v) {
  gl.on = v
  document.documentElement.classList.toggle('gl-on', v)
  gl.version++
  emit()
}

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      gl.mouse.x = e.clientX
      gl.mouse.y = e.clientY
    },
    { passive: true },
  )
}

/** WebGL2 existe neste navegador? */
export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
