import Totoro from './Totoro.jsx'
import { Sparkle } from './Deco.jsx'

/** Cortina das trocas de página (controlada pelas classes curtain-in/out no <html>). */
export default function Curtain() {
  return (
    <div className="curtain" aria-hidden="true">
      <div className="curtain__inner">
        <Totoro body="#1a1a1a" belly="rgba(255,255,255,0.5)" className="curtain__totoro" />
        <p>
          <Sparkle className="curtain__spark" /> Daphne Binder
        </p>
      </div>
    </div>
  )
}
