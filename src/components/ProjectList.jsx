import { useEffect, useRef, useState } from 'react'
import { categories, projects } from '../data/projects.js'
import { useMediaQuery } from '../hooks/useMediaQuery.js'
import { LINE, vibrateLine } from '../strings/lines.js'
import { motifFor } from '../strings/motifs.js'
import { play } from '../strings/sound.js'
import StringCanvas from './StringCanvas.jsx'

const MOTIF_STRINGS = 24
const countIn = (key) => (key === 'all' ? projects.length : projects.filter((p) => p.cat === key).length)
const positionOf = (index) => (projects.length > 1 ? index / (projects.length - 1) : 0)

export default function ProjectList({ filter, onFilter, opened, onToggle }) {
  const [shown, setShown] = useState(projects[0])
  const narrow = useMediaQuery('(max-width: 860px)')

  return (
    <section id="projets">
      <h2>Chaque projet est une corde. Écartez-les.</h2>
      <div className="filters" role="group" aria-label="Filtrer les projets">
        {categories.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={key === filter} onClick={() => onFilter(key)}>
            {label}, {countIn(key)}
          </button>
        ))}
      </div>

      <div className="projects">
        <ul>
          {projects.map((project, index) => (
            <Project
              key={project.id}
              project={project}
              index={index}
              open={opened.includes(project.id)}
              hidden={filter !== 'all' && project.cat !== filter}
              withMotif={narrow}
              onToggle={onToggle}
              onShow={setShown}
            />
          ))}
        </ul>
        {!narrow && (
          <div className="scene">
            <StringCanvas count={MOTIF_STRINGS} draw={motifFor(shown)} />
          </div>
        )}
      </div>
    </section>
  )
}

function Project({ project, index, open, hidden, withMotif, onToggle, onShow }) {
  const lineRef = useRef(null)
  const stopRef = useRef(null)
  const panelId = `projet-${project.id}-fiche`

  // On small screens the drawing sits in the panel. It is built on first opening,
  // then kept so that the panel does not jump while it closes.
  const [built, setBuilt] = useState(open)
  if (open && !built) setBuilt(true)

  useEffect(() => () => stopRef.current?.(), [])

  function vibrate() {
    stopRef.current?.()
    stopRef.current = vibrateLine(lineRef.current)
    play(positionOf(index), 0.3)
  }

  return (
    <li
      id={`projet-${project.id}`}
      className={open ? 'project open' : 'project'}
      hidden={hidden}
      onPointerEnter={(event) => event.pointerType === 'mouse' && onShow(project)}
      onFocus={() => onShow(project)}
    >
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          data-note={positionOf(index)}
          onPointerEnter={(event) => event.pointerType === 'mouse' && vibrate()}
          onClick={() => {
            onShow(project)
            onToggle(project)
            vibrate()
          }}
        >
          <span className="title">{project.t}</span>
          <span className="kind">{project.k}</span>
          <svg viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
            <path d={LINE} ref={lineRef} />
          </svg>
        </button>
      </h3>
      <div className="panel" id={panelId}>
        <div className="clip">
          <div className="sheet">
            {withMotif && built && (
              <div className="scene">
                <StringCanvas count={MOTIF_STRINGS} draw={motifFor(project)} />
              </div>
            )}
            <div>
              <p className="lead">{project.d}</p>
              <p>{project.desc}</p>
              {project.url ? (
                <a className="visit" href={project.url} target="_blank" rel="noopener">
                  Voir le site<span className="hidden"> {project.t}, nouvel onglet</span>
                </a>
              ) : (
                <span className="soon">{project.soon || 'Lien à venir'}</span>
              )}
            </div>
            <dl>
              <dt>Rôle</dt><dd>{project.role}</dd>
              <dt>Pour</dt><dd>{project.for}</dd>
              <dt>Statut</dt><dd>{project.year}</dd>
              {project.ents && (
                <>
                  <dt>Entités</dt>
                  <dd>
                    {project.ents.map(([name, text]) => (
                      <p key={name}><strong>{name}</strong><br />{text}</p>
                    ))}
                  </dd>
                </>
              )}
              {project.stack.length > 0 && <><dt>Stack</dt><dd>{project.stack.join(', ')}</dd></>}
            </dl>
          </div>
        </div>
      </div>
    </li>
  )
}
