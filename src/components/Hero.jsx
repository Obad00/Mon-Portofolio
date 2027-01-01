import { useRef, useState } from 'react'
import { projects } from '../data/projects.js'
import { useMediaQuery } from '../hooks/useMediaQuery.js'
import { capitalize, inWords } from '../utils/format.js'
import NameStrings from './NameStrings.jsx'

const total = projects.length
const TITLE = `${capitalize(inWords(total, true))} cordes, ${inWords(total)} projets.`

export default function Hero({ onOpen, inviting }) {
  const [active, setActive] = useState(-1)
  const startsSound = useRef(false)
  const mouse = useMediaQuery('(hover: hover) and (pointer: fine)')
  const project = projects[active]

  const hint = mouse ? 'Cliquez une fois, puis passez la souris dessus : elles sonnent.' : 'Touchez-les : elles sonnent.'
  const invitation = mouse
    ? "Cliquez n'importe où pour entendre les cordes"
    : "Touchez l'écran pour entendre les cordes"
  const title = project ? project.t : inviting ? invitation : TITLE
  const detail = project ? (inviting ? invitation : project.d) : hint

  // Pressing the invitation itself only starts the sound: no project opens.
  const notePress = () => {
    startsSound.current = inviting
  }
  const onClick = () => {
    if (!startsSound.current) onOpen(project ?? projects[0])
    startsSound.current = false
  }

  return (
    <header className="hero" id="top">
      <h1 className="hidden">Adama Dabo, entrepreneur et développeur à Dakar</h1>
      <NameStrings count={total} onActive={setActive} onOpen={(index) => onOpen(projects[index])} />
      <div className="hero-text">
        <p>Entrepreneur et développeur à Dakar. Je construis des entreprises et les produits numériques qui les font vivre, de l'idée jusqu'à la mise en production.</p>
        <button className="playing" type="button" onPointerDown={notePress} onKeyDown={notePress} onClick={onClick}>
          <span>
            <b>{title}</b>
            <small>{detail}</small>
          </span>
          <span className="reserve" aria-hidden="true">
            <b>{invitation}</b>
            <small>{hint}</small>
          </span>
          {project && (
            <span className="reserve" aria-hidden="true">
              <b>{project.t}</b>
              <small>{invitation}</small>
            </span>
          )}
        </button>
      </div>
    </header>
  )
}
