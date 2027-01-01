import { useEffect, useRef, useState } from 'react'
import { contact } from '../data/contact.js'
import { projects } from '../data/projects.js'
import { word } from '../strings/word.js'
import SectionEdge from './SectionEdge.jsx'
import StringCanvas from './StringCanvas.jsx'

const COPY_LABEL = "Copier l'adresse"
const drawWord = word('ENSEMBLE')

export default function Contact() {
  const addressRef = useRef(null)
  const [label, setLabel] = useState(COPY_LABEL)

  useEffect(() => {
    if (label === COPY_LABEL) return
    const timer = window.setTimeout(() => setLabel(COPY_LABEL), 2200)
    return () => window.clearTimeout(timer)
  }, [label])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email)
      setLabel('Adresse copiée')
    } catch {
      // No clipboard access: select the address so it can be copied by hand.
      window.getSelection().selectAllChildren(addressRef.current)
      setLabel('Adresse sélectionnée')
    }
  }

  return (
    <section id="contact">
      <SectionEdge />
      <h2>
        Un projet, une idée, une question ? Travaillons<span className="hidden"> ensemble</span>
        <StringCanvas count={projects.length} draw={drawWord} />
      </h2>
      <a className="email" href={`mailto:${contact.email}`} ref={addressRef}>{contact.email}</a>
      <div className="details">
        <button type="button" onClick={copyEmail} aria-live="polite">{label}</button>
        {contact.phones.map((phone) => (
          <a key={phone} href={`tel:${phone.replaceAll(' ', '')}`}>{phone}</a>
        ))}
        <a className="link" href={contact.github} target="_blank" rel="noopener">{contact.github.replace('https://', '')}</a>
        <span>{contact.status}</span>
      </div>
    </section>
  )
}
