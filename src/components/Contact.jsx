import Badge from './Badge.jsx'
import Totoro from './Totoro.jsx'
import { Sparkle, Heart, Squiggle } from './Deco.jsx'
import { contact } from '../data.js'

export default function Contact() {
  return (
    <section className="contact dark" id="contato" data-guide="contact">
      <Sparkle className="contact__deco contact__deco--1 deco--spin" data-speed="0.4" />
      <Heart className="contact__deco contact__deco--2 deco--float" data-speed="-0.3" />
      <Squiggle className="contact__deco contact__deco--3" data-speed="0.2" />
      <div className="wrap contact__inner">
        {/* o Totoro 3D senta aqui dentro do selo e acena */}
        <div className="contact__badgewrap">
          <Badge size={190} className="contact__badge spin" color="#f3cef0">
            <Totoro body="#f3cef0" belly="rgba(243, 206, 240, 0.16)" className="badge__totoro" />
          </Badge>
          <span className="contact__spot" data-guide-spot />
        </div>
        <p className="eyebrow" data-reveal>Contato</p>
        <h2 className="contact__title" data-split>
          Vamos criar algo juntos?
        </h2>
        <p className="contact__note" data-reveal>
          Mais trabalhos podem ser apresentados durante uma eventual reunião. Obrigada pela atenção!
        </p>
        <a className="contact__mail" href={`mailto:${contact.email}`} data-reveal data-cursor="escrever">
          {contact.email}
        </a>
        <ul className="contact__links" data-reveal>
          <li>
            <a href={contact.behance} target="_blank" rel="noreferrer">Behance ↗</a>
          </li>
          <li>
            <a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          </li>
        </ul>
      </div>
      <footer className="footer wrap">
        <span>© {new Date().getFullYear()} Daphne Binder</span>
        <span>Graphics by Daphne · since 2015</span>
      </footer>
    </section>
  )
}
