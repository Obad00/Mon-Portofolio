import { engagements } from '../data/experience.js'
import SectionEdge from './SectionEdge.jsx'
import Timeline from './Timeline.jsx'

export default function Experience() {
  return (
    <section className="light" id="experience">
      <SectionEdge />
      <h2>L'expérience, à sa place dans le temps.</h2>
      <Timeline />
      <h3 className="engagements-title">Engagements</h3>
      <div className="engagements">
        {engagements.map(([title, text]) => (
          <div key={title}>
            <h4>{title}</h4>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
