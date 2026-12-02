// Sons de interface sintetizados com Web Audio (nenhum arquivo para baixar).
// Desligados por padrão; o botão de som da navegação liga e lembra a escolha.

let ctx = null
let on = false
try {
  on = localStorage.getItem('sound') === 'on'
} catch {}
const listeners = new Set()

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function tone({ type = 'sine', from = 600, to = 300, dur = 0.15, vol = 0.2, delay = 0 }) {
  if (!on) return
  const a = ac()
  const t = a.currentTime + delay
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = type
  o.frequency.setValueAtTime(from, t)
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(a.destination)
  o.start(t)
  o.stop(t + dur + 0.02)
}

function noise({ dur = 0.5, from = 400, to = 3000, vol = 0.15 }) {
  if (!on) return
  const a = ac()
  const t = a.currentTime
  const len = Math.floor(a.sampleRate * dur)
  const buf = a.createBuffer(1, len, a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  const src = a.createBufferSource()
  src.buffer = buf
  const f = a.createBiquadFilter()
  f.type = 'bandpass'
  f.Q.value = 1.4
  f.frequency.setValueAtTime(from, t)
  f.frequency.exponentialRampToValueAtTime(to, t + dur)
  const g = a.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f).connect(g).connect(a.destination)
  src.start(t)
}

export const sound = {
  get on() {
    return on
  },
  /** liga/desliga sem tocar nada (usado pela capa de entrada) */
  set(v) {
    on = !!v
    try {
      localStorage.setItem('sound', on ? 'on' : 'off')
    } catch {}
    if (on) ac()
    listeners.forEach((l) => l(on))
  },
  toggle() {
    on = !on
    try {
      localStorage.setItem('sound', on ? 'on' : 'off')
    } catch {}
    if (on) sound.plim()
    listeners.forEach((l) => l(on))
    return on
  },
  subscribe(fn) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  },
  pop: () => tone({ from: 900, to: 220, dur: 0.09, vol: 0.25 }),
  boing: (k = 1) => tone({ type: 'triangle', from: 180 * (0.8 + k * 0.4), to: 520 * (0.8 + k * 0.4), dur: 0.22, vol: 0.12 * k }),
  plim: () => {
    tone({ from: 1320, to: 1300, dur: 0.35, vol: 0.12 })
    tone({ from: 1760, to: 1740, dur: 0.5, vol: 0.1, delay: 0.09 })
  },
  whoosh: () => noise({ dur: 0.6, from: 300, to: 2600, vol: 0.12 }),
  land: () => {
    tone({ type: 'sine', from: 160, to: 60, dur: 0.25, vol: 0.35 })
    tone({ type: 'triangle', from: 240, to: 640, dur: 0.3, vol: 0.08, delay: 0.06 })
  },
  /** acorde suave e quentinho (entrada do site) */
  hello: () => {
    ;[523.25, 659.25, 783.99, 987.77].forEach((f, i) =>
      tone({ type: 'sine', from: f, to: f * 0.998, dur: 2.2, vol: 0.06, delay: i * 0.07 }),
    )
    tone({ type: 'triangle', from: 1567.98, to: 1560, dur: 1.2, vol: 0.035, delay: 0.35 })
  },
  /** "hm?" — o Totoro percebendo que você chegou */
  hm: () => {
    tone({ type: 'sine', from: 330, to: 392, dur: 0.18, vol: 0.12 })
    tone({ type: 'sine', from: 392, to: 523, dur: 0.22, vol: 0.12, delay: 0.2 })
  },
  roar: () => {
    tone({ type: 'sawtooth', from: 90, to: 70, dur: 0.9, vol: 0.12 })
    tone({ type: 'square', from: 140, to: 95, dur: 0.8, vol: 0.05, delay: 0.05 })
    noise({ dur: 0.9, from: 200, to: 600, vol: 0.08 })
  },
}
