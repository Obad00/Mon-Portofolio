import { about } from '../data/about.js'
import { word } from '../strings/word.js'
import SectionEdge from './SectionEdge.jsx'
import StringCanvas from './StringCanvas.jsx'

const drawWord = word('TRANSMETTRE')

export default function About() {
  return (
    <section className="light" id="apropos">
      <SectionEdge />
      <h2>
        Construire pas à pas, et <span className="hidden">transmettre </span>
        <StringCanvas count={15} draw={drawWord} spread />
        ce qu'on apprend.
      </h2>
      <div className="about">
        {about.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </div>
    </section>
  )
}
