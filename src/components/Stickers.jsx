import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import Totoro from './Totoro.jsx'
import Badge from './Badge.jsx'
import { sound } from '../fx/sound.js'

/*
 * Adesivos de arrastar: uma cartela no contato; o visitante "descola" um adesivo,
 * arrasta e cola em qualquer lugar da página. Eles ficam lá mesmo depois de
 * recarregar (localStorage, só neste navegador). Duplo clique remove um adesivo.
 */

const KEY = 'daphne-stickers'
const MAX = 60

const Heart = () => (
  <svg viewBox="0 0 100 100">
    <path fill="#f39be9" d="M50 90 C22 70 5 52 5 32 C5 17 16 7 29 7 C39 7 46 13 50 21 C54 13 61 7 71 7 C84 7 95 17 95 32 C95 52 78 70 50 90Z" />
    <ellipse cx="30" cy="28" rx="10" ry="6" fill="#fff" opacity=".55" transform="rotate(-30 30 28)" />
  </svg>
)
const Star = ({ color = '#c8a2f5' }) => {
  const pts = []
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2
    const r = i % 2 ? 21 : 44
    pts.push(`${50 + Math.cos(a) * r},${52 + Math.sin(a) * r}`)
  }
  return (
    <svg viewBox="0 0 100 100">
      <polygon points={pts.join(' ')} fill={color} stroke={color} strokeWidth="10" strokeLinejoin="round" />
    </svg>
  )
}
const Sparkle = ({ color = '#1a1a1a' }) => (
  <svg viewBox="0 0 100 100">
    <path fill={color} d="M50 2 C54 34 66 46 98 50 C66 54 54 66 50 98 C46 66 34 54 2 50 C34 46 46 34 50 2Z" />
  </svg>
)
const Flower = () => (
  <svg viewBox="0 0 100 100">
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2
      return <circle key={i} cx={50 + Math.cos(a) * 25} cy={50 + Math.sin(a) * 25} r="20" fill="#f3cef0" />
    })}
    <circle cx="50" cy="50" r="15" fill="#f39be9" />
  </svg>
)

/** Os desenhos dos adesivos (o tamanho base fica no CSS). */
export const STICKERS = {
  totoro: { label: 'Totoro', render: () => <span className="stk__totoro"><Totoro body="#1a1a1a" belly="#f8dcf5" /></span> },
  heart: { label: 'Coração', render: () => <Heart /> },
  star: { label: 'Estrela', render: () => <Star /> },
  sparkle: { label: 'Brilho', render: () => <Sparkle /> },
  badge: {
    label: 'Selo',
    render: () => (
      <span className="stk__badge">
        <Badge size="100%" color="#1a1a1a">
          <Totoro body="#1a1a1a" belly="transparent" className="stk__badge-totoro" />
        </Badge>
      </span>
    ),
  },
  since: { label: 'since 2015', render: () => <span className="stk__pill stk__pill--ink">since 2015</span> },
  gg: { label: 'GG', render: () => <span className="stk__bubble">GG!</span> },
  design: { label: '♥ design', render: () => <span className="stk__pill stk__pill--pink">♥ design</span> },
  flower: { label: 'Flor', render: () => <Flower /> },
  hi: { label: 'oi!', render: () => <span className="stk__bubble stk__bubble--pink">oi!</span> },
}
const SHEET = ['totoro', 'heart', 'badge', 'star', 'since', 'gg', 'sparkle', 'design', 'flower', 'hi']

const Ctx = createContext(null)

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return []
  }
}

/** Camada onde os adesivos colados ficam (coordenadas da página). */
export function StickerProvider({ children }) {
  const [placed, setPlaced] = useState(load)
  const [drag, setDrag] = useState(null) // { type, rot, fromId }
  const ghost = useRef()

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(placed))
    } catch {}
  }, [placed])

  const start = useCallback((e, type, fromId) => {
    e.preventDefault()
    const rot = (Math.random() - 0.5) * 30
    setDrag({ type, rot, fromId, x: e.clientX, y: e.clientY })
    document.documentElement.classList.add('is-dragging-sticker')
    sound.pop()
  }, [])

  useEffect(() => {
    if (!drag) return
    const move = (e) => {
      if (ghost.current) ghost.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%) rotate(${drag.rot + 8}deg) scale(1.18)`
    }
    const up = (e) => {
      document.documentElement.classList.remove('is-dragging-sticker')
      // soltar em cima da cartela = devolver
      const overSheet = document.elementFromPoint(e.clientX, e.clientY)?.closest('.sheet')
      setPlaced((list) => {
        const rest = drag.fromId ? list.filter((s) => s.id !== drag.fromId) : list
        if (overSheet) return rest
        const s = {
          id: Math.random().toString(36).slice(2),
          type: drag.type,
          x: (e.clientX + scrollX) / document.documentElement.clientWidth,
          y: e.clientY + scrollY,
          rot: drag.rot,
          fresh: true,
        }
        return [...rest, s].slice(-MAX)
      })
      sound.pop()
      setDrag(null)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up, { once: true })
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
  }, [drag])

  const remove = (id) => {
    setPlaced((l) => l.filter((s) => s.id !== id))
    sound.boing(0.6)
  }
  const clear = () => {
    setPlaced([])
    sound.whoosh()
  }

  return (
    <Ctx.Provider value={{ start, clear, count: placed.length }}>
      <div className="stk-layer" aria-hidden="true">
        {placed.map((s) => (
          <span
            key={s.id}
            className={`stk stk--${s.type} stk--placed${s.fresh ? ' is-fresh' : ''}${drag?.fromId === s.id ? ' is-lifted' : ''}`}
            style={{ left: `${s.x * 100}%`, top: s.y, '--rot': `${s.rot}deg` }}
            onPointerDown={(e) => start(e, s.type, s.id)}
            onDoubleClick={() => remove(s.id)}
            onAnimationEnd={() => (s.fresh = false)}
            title="Arraste para mover · duplo clique para remover"
          >
            {STICKERS[s.type]?.render()}
          </span>
        ))}
      </div>
      {children}
      {drag && (
        <span
          ref={ghost}
          className={`stk stk--${drag.type} stk--ghost`}
          style={{ transform: `translate(${drag.x}px, ${drag.y}px) translate(-50%, -50%) rotate(${drag.rot + 8}deg) scale(1.18)` }}
        >
          {STICKERS[drag.type]?.render()}
        </span>
      )}
    </Ctx.Provider>
  )
}

/** A cartela (vai na seção de contato). */
export function StickerSheet() {
  const ctx = useContext(Ctx)
  return (
    <div className="sheet" data-cursor="descolar">
      <div className="sheet__head">
        <strong>Cartela de adesivos</strong>
        <span>Arraste para colar em qualquer lugar do site ✦</span>
      </div>
      <div className="sheet__grid">
        {SHEET.map((t) => (
          <button key={t} className={`sheet__slot`} aria-label={`Adesivo ${STICKERS[t].label}: arraste para colar`} onPointerDown={(e) => ctx.start(e, t)}>
            <span className={`stk stk--${t}`}>{STICKERS[t].render()}</span>
          </button>
        ))}
      </div>
      {ctx.count > 0 && (
        <button className="sheet__clear" onClick={ctx.clear}>
          Descolar todos ({ctx.count})
        </button>
      )}
    </div>
  )
}
