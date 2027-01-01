import { education } from '../data/education.js'
import { word } from '../strings/word.js'
import SectionEdge from './SectionEdge.jsx'
import StringCanvas from './StringCanvas.jsx'

const steps = education.map((item) => ({
  ...item,
  draw: word(item.mark || item.t.slice(0, 3).toUpperCase(), { align: 'left', margin: 0.07 }),
}))

export default function Education() {
  return (
    <section id="parcours">
      <SectionEdge />
      <h2>Parcours et diplômes.</h2>
      <ol className="education">
        {steps.map((item) => (
          <li key={item.t}>
            <StringCanvas count={11} draw={item.draw} />
            <h3>{item.t}</h3>
            <div className="school">{item.s}<br />{item.d}</div>
            <p>{item.ty.join(', ')}. {item.p}</p>
            {item.sk.length > 0 && <p>{item.sk.join(', ')}</p>}
          </li>
        ))}
      </ol>
    </section>
  )
}
