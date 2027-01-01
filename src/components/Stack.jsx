import { useState } from 'react'
import { skills } from '../data/skills.js'
import { play } from '../strings/sound.js'

// Each string has its own length above the label, so the names form a wave.
let index = 0
const groups = skills.map(([name, list]) => ({
  name,
  list: list.map((tech) => {
    const i = index++
    return { tech, i, height: Math.round(110 + Math.sin(i * 0.31) * 62 + Math.sin(i * 0.83) * 30) }
  }),
}))
const total = index

export default function Stack() {
  const [active, setActive] = useState(-1)

  return (
    <section id="stack">
      <h2>{total} technologies.</h2>
      <div className="stack" tabIndex={0} role="group" aria-label="Technologies par groupe">
        {groups.map(({ name, list }) => (
          <div className="group" key={name} style={{ '--n': list.length }}>
            <ul aria-label={name}>
              {list.map(({ tech, i, height }) => (
                <li
                  key={tech}
                  className={i === active ? 'on' : undefined}
                  style={{ '--h': `${height}px` }}
                  data-note={i / (total - 1)}
                  onPointerEnter={() => {
                    setActive(i)
                    play(i / (total - 1), 0.3)
                  }}
                  onPointerLeave={(event) => event.pointerType === 'mouse' && setActive(-1)}
                >
                  <span>{tech}</span>
                </li>
              ))}
            </ul>
            <h3>{name}</h3>
          </div>
        ))}
      </div>
    </section>
  )
}
