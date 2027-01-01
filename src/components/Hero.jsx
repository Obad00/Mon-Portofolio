import { useState } from 'react'
import { projects } from '../data/projects.js'
import { useMediaQuery } from '../hooks/useMediaQuery.js'
import { capitalize, inWords } from '../utils/format.js'
import NameStrings from './NameStrings.jsx'

const total = projects.length

export default function Hero({ onOpen }) {
  const [active, setActive] = useState(-1)
  const mouse = useMediaQuery('(hover: hover) and (pointer: fine)')
  const project = projects[active]

  return (
    <header className="hero" id="top">
      <h1 className="hidden">Adama Dabo, entrepreneur et développeur à Dakar</h1>
      <NameStrings count={total} onActive={setActive} onOpen={(index) => onOpen(projects[index])} />
      <div className="hero-text">
        <p>Entrepreneur et développeur à Dakar. Je construis des entreprises et les produits numériques qui les font vivre, de l'idée jusqu'à la mise en production.</p>
        <button className="playing" type="button" onClick={() => onOpen(project ?? projects[0])}>
          <b>{project ? project.t : `${capitalize(inWords(total, true))} cordes, ${inWords(total)} projets.`}</b>
          <span>
            {project
              ? project.d
              : mouse
                ? 'Cliquez une fois, puis passez la souris dessus : elles sonnent.'
                : 'Touchez-les : elles sonnent.'}
          </span>
        </button>
      </div>
    </header>
  )
}
