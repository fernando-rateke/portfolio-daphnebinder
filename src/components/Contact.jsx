import { useRef, useState } from 'react'
import gsap from 'gsap'
import Badge from './Badge.jsx'
import Totoro from './Totoro.jsx'
import { StickerSheet } from './Stickers.jsx'
import { contact } from '../data.js'
import { sound } from '../fx/sound.js'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Aviãozinho de papel (dobrado a partir do e-mail). */
const PLANE = `<svg viewBox="0 0 120 80" aria-hidden="true">
  <path d="M4 38 L116 4 L60 76 L48 50 Z" fill="#fff7fe" stroke="#1a1a1a" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M116 4 L48 50 L40 70 L60 76" fill="#f3cef0" stroke="#1a1a1a" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M48 50 L4 38" fill="none" stroke="#1a1a1a" stroke-width="3.5" stroke-linecap="round"/>
</svg>`

export default function Contact() {
  const mail = useRef()
  const [toast, setToast] = useState(false)

  // clique no e-mail: copia, ele vira um aviãozinho que sai voando e depois abre o app de e-mail
  const send = (e) => {
    e.preventDefault()
    const href = `mailto:${contact.email}`
    navigator.clipboard?.writeText(contact.email).catch(() => {})
    setToast(true)
    setTimeout(() => setToast(false), 2600)
    if (reduced()) {
      location.href = href
      return
    }
    const r = mail.current.getBoundingClientRect()
    const plane = document.createElement('div')
    plane.className = 'plane'
    document.body.appendChild(plane)
    plane.innerHTML = PLANE
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    gsap.set(plane, { x: cx, y: cy, xPercent: -50, yPercent: -50, scale: 0, rotate: -10 })
    sound.whoosh()
    const tl = gsap.timeline({
      onComplete: () => {
        plane.remove()
        gsap.to(mail.current, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' })
        location.href = href
      },
    })
    tl.to(mail.current, { scaleX: 0.2, scaleY: 0.6, opacity: 0, duration: 0.35, ease: 'power3.in' })
      .to(plane, { scale: 1, rotate: -8, duration: 0.35, ease: 'back.out(2.5)' }, '-=0.1')
      // dá uma volta (looping) e sai pelo canto de cima
      .to(plane, {
        keyframes: [
          { x: cx - 160, y: cy - 60, rotate: -40, duration: 0.35, ease: 'sine.inOut' },
          { x: cx - 60, y: cy - 220, rotate: -150, duration: 0.3, ease: 'sine.inOut' },
          { x: cx + 140, y: cy - 160, rotate: -300, duration: 0.3, ease: 'sine.inOut' },
          { x: innerWidth + 200, y: -200, rotate: -340, scale: 0.6, duration: 0.6, ease: 'power2.in' },
        ],
      })
  }

  return (
    <section className="contact dark" id="contato">
      <div className="wrap contact__inner">
        <Badge size={170} className="contact__badge spin" color="#f3cef0">
          <Totoro body="#f3cef0" belly="rgba(243, 206, 240, 0.16)" className="badge__totoro" />
        </Badge>
        <p className="eyebrow" data-reveal>Contato</p>
        <h2 className="contact__title" data-split>
          Vamos criar algo juntos?
        </h2>
        <p className="contact__note" data-reveal>
          Mais trabalhos podem ser apresentados durante uma eventual reunião. Obrigada pela atenção!
        </p>
        <a ref={mail} className="contact__mail" href={`mailto:${contact.email}`} onClick={send} data-reveal data-cursor="enviar">
          {contact.email}
        </a>
        <p className={`contact__toast${toast ? ' is-on' : ''}`} role="status">
          {toast ? 'E-mail copiado ✦ abrindo seu app de e-mail…' : ''}
        </p>
        <ul className="contact__links" data-reveal>
          <li>
            <a href={contact.behance} target="_blank" rel="noreferrer">Behance ↗</a>
          </li>
          <li>
            <a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          </li>
        </ul>
        <StickerSheet />
      </div>
      <footer className="footer wrap">
        <span>© {new Date().getFullYear()} Daphne Binder</span>
        <span>Graphics by Daphne · since 2015</span>
      </footer>
    </section>
  )
}
