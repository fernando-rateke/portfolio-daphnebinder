import { forwardRef, lazy, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { sound } from '../fx/sound.js'
import LazyCanvas from './LazyCanvas.jsx'
import TitleCard from './TitleCard.jsx'
import { useLightbox } from './Lightbox.jsx'
import { twitch, contact } from '../data.js'
import Totoro from './Totoro.jsx'

const CarouselScene = lazy(() => import('../three/CarouselScene.jsx'))
const EmoteRain = lazy(() => import('../three/EmoteRain.jsx'))

export default function Twitch() {
  const open = useLightbox()
  const drag = useRef({ target: 0, dragging: false, moved: 0, x: 0 })
  const [idx, setIdx] = useState(0)
  const step = (Math.PI * 2) / twitch.items.length
  const images = twitch.items.map((i) => ({ src: i.src, title: `Twitch Graphics — ${i.title}` }))

  const down = (e) => {
    const d = drag.current
    d.dragging = true
    d.moved = 0
    d.x = e.clientX
  }
  const move = (e) => {
    const d = drag.current
    if (!d.dragging) return
    const dx = e.clientX - d.x
    d.x = e.clientX
    d.moved += Math.abs(dx)
    d.target += dx * 0.0055
  }
  const up = () => {
    const d = drag.current
    d.dragging = false
    d.target = Math.round(d.target / step) * step // encaixa no board mais próximo
  }
  const nudge = (dir) => {
    const d = drag.current
    d.target = (Math.round(d.target / step) - dir) * step
  }

  const alerts = useRef()
  const [following, setFollowing] = useState(false)
  const follow = (force) => {
    if (following && force !== true) {
      setFollowing(false)
      return
    }
    setFollowing(true)
    alerts.current?.push({ kind: 'follow', who: 'você' })
    window.dispatchEvent(new Event('emote-burst'))
  }

  return (
    <section className="twitch" id="trabalhos">
      <TitleCard index="01" title={twitch.title} years={twitch.years} />
      <div className="twitch__stage dark">
        <div className="wrap twitch__head">
          <p className="twitch__text" data-reveal>{twitch.text}</p>
          <p className="twitch__count" data-reveal>
            <strong>50+</strong> clientes desde 2015
          </p>
        </div>
        {/* a seção vira uma "live": player com os boards, chat e alertas no estilo que ela desenha */}
        <div className="wrap live">
          <div className="live__player">
            <div className="live__bar">
              <span className="live__badge">AO VIVO</span>
              <strong className="live__channel">daphnebinder</strong>
              <span className="live__title">Overlays, alertas e painéis · {twitch.items[idx].title}</span>
              <span className="live__viewers" aria-hidden="true">👁 você + 50 clientes</span>
            </div>
            <div
              className="twitch__carousel"
              data-cursor="arraste"
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerLeave={up}
              onPointerCancel={up}
            >
              <LazyCanvas className="twitch__canvas" camera={{ position: [0, 0.6, 11.2], fov: 32 }}>
                <CarouselScene items={twitch.items} drag={drag} onOpen={(i) => open(images, i)} onIndex={setIdx} />
              </LazyCanvas>
              <Alerts ref={alerts} />
            </div>
            <div className="twitch__controls">
              <button className="round" aria-label="Board anterior" onClick={() => nudge(-1)}>←</button>
              <div className="twitch__label" aria-live="polite">
                <span>{String(idx + 1).padStart(2, '0')} / {String(twitch.items.length).padStart(2, '0')}</span>
                <strong>{twitch.items[idx].title}</strong>
              </div>
              <button className="round" aria-label="Próximo board" onClick={() => nudge(1)}>→</button>
              <button className={`live__follow${following ? ' is-on' : ''}`} onClick={follow}>
                {following ? 'Seguindo ♥' : '♥ Seguir'}
              </button>
            </div>
          </div>
          <LiveChat board={twitch.items[idx].title} onCommand={(t) => /segui|follow/i.test(t) && follow(true)} />
        </div>
        <p className="wrap twitch__more" data-reveal>
          Mais trabalhos em{' '}
          <a href={contact.behance} target="_blank" rel="noreferrer">behance.net/daphnebinder</a>
        </p>
        {/* chuva de emotes: caem quando a seção aparece e empilham aqui embaixo */}
        <LazyCanvas
          className="twitch__emotes"
          orthographic
          camera={{ zoom: 1, position: [0, 0, 500], near: 0.1, far: 2000 }}
        >
          <EmoteRain />
        </LazyCanvas>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
// Alertas (no estilo dos alertas de live que ela desenha)
// ---------------------------------------------------------------------------
const Alerts = forwardRef(function Alerts(_, ref) {
  const [list, setList] = useState([])
  useImperativeHandle(ref, () => ({
    push(a) {
      const id = Math.random()
      setList((l) => [...l.slice(-1), { ...a, id }])
      sound.plim()
      setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), 4200)
    },
  }))
  // de vez em quando, um alerta de alguém do chat
  useEffect(() => {
    const t = setInterval(() => {
      const el = document.querySelector('.live')
      const r = el?.getBoundingClientRect()
      if (!r || r.bottom < 0 || r.top > innerHeight) return
      const who = NAMES[Math.floor(Math.random() * NAMES.length)]
      const kind = Math.random() < 0.6 ? 'follow' : 'hearts'
      ref.current?.push({ kind, who })
    }, 16000)
    return () => clearInterval(t)
  }, [ref])
  return (
    <div className="alerts" aria-live="polite">
      {list.map((a) => (
        <div key={a.id} className={`alert alert--${a.kind}`}>
          <span className="alert__totoro" aria-hidden="true">
            <Totoro body="#1a1a1a" belly="#f8dcf5" />
          </span>
          <span className="alert__text">
            <small>{a.kind === 'follow' ? 'Novo seguidor!' : 'Chuva de corações!'}</small>
            <strong>{a.kind === 'follow' ? a.who : `${a.who} mandou ♥♥♥`}</strong>
          </span>
          <span className="alert__spark" aria-hidden="true">✦</span>
        </div>
      ))}
    </div>
  )
})

// ---------------------------------------------------------------------------
// Chat (nomes e mensagens fictícios, só para a brincadeira da "live")
// ---------------------------------------------------------------------------
const NAMES = ['pixel_mel', 'nuvem_rosa', 'kaio.gg', 'lulu_streams', 'bit_da_bia', 'totorofan', 'gamer_cacau', 'luz_neon', 'sapo_dev', 'mimi_art']
const COLORS = ['#f39be9', '#c8a2f5', '#7fd8ff', '#ffd36e', '#8ef0b5', '#ff9a9a']
const LINES = [
  'que overlay lindo!!',
  'a tela de offline da {b} é perfeita',
  'quem fez isso??',
  '<3 <3 <3',
  'GG',
  'as cores ✨',
  'TOTORO!!!',
  'quero um desses pro meu canal',
  'os alertas são muito fofos',
  'o painel da {b} ficou top',
  'rosa é vida',
  '{b} ficou chique demais',
  'arrasta pro lado que tem mais',
  'oi Daphne! ♥',
]
let mid = 0
const line = (b) => {
  const name = NAMES[Math.floor(Math.random() * NAMES.length)]
  return {
    id: mid++,
    name,
    color: COLORS[name.length % COLORS.length],
    text: LINES[Math.floor(Math.random() * LINES.length)].replace('{b}', b),
  }
}

function LiveChat({ board, onCommand }) {
  const [msgs, setMsgs] = useState(() => [line(board), line(board), line(board)])
  const [text, setText] = useState('')
  const list = useRef()
  const boardRef = useRef(board)
  boardRef.current = board

  useEffect(() => {
    let t
    const tick = () => {
      const el = list.current
      const r = el?.getBoundingClientRect()
      if (r && r.bottom > 0 && r.top < innerHeight) setMsgs((m) => [...m.slice(-24), line(boardRef.current)])
      t = setTimeout(tick, 1400 + Math.random() * 2200)
    }
    t = setTimeout(tick, 1500)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const el = list.current
    if (el) el.scrollTop = el.scrollHeight
  }, [msgs])

  const send = (e) => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    setText('')
    setMsgs((m) => [...m.slice(-24), { id: mid++, name: 'você', color: '#ffffff', text: t, me: true }])
    sound.pop()
    onCommand?.(t)
    setTimeout(() => setMsgs((m) => [...m.slice(-24), { id: mid++, name: 'totoro_bot', color: '#f39be9', text: 'obrigado pela visita! ♥', bot: true }]), 900)
  }

  return (
    <aside className="live__chat" aria-label="Chat da live (brincadeira)">
      <header>Chat da live</header>
      <ol ref={list} className="live__msgs">
        {msgs.map((m) => (
          <li key={m.id} className={m.me ? 'is-me' : m.bot ? 'is-bot' : ''}>
            <b style={{ color: m.color }}>{m.name}</b> {m.text}
          </li>
        ))}
      </ol>
      <form onSubmit={send} className="live__form">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Diga oi no chat…" maxLength={80} aria-label="Mensagem no chat" />
        <button type="submit" aria-label="Enviar">➤</button>
      </form>
    </aside>
  )
}
