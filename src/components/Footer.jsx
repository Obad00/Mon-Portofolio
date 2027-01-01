import { useEffect, useState } from 'react'
import { contact } from '../data/contact.js'

const dakarTime = () =>
  new Date().toLocaleTimeString('fr-FR', { timeZone: 'Africa/Dakar', hour: '2-digit', minute: '2-digit' })

const YEAR = new Date().getFullYear()

export default function Footer() {
  const [time, setTime] = useState(dakarTime)

  useEffect(() => {
    const timer = window.setInterval(() => setTime(dakarTime()), 30000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <footer>
      <span>© {YEAR} Adama Dabo</span>
      <span>{contact.place}</span>
      <span>Dakar, {time}</span>
    </footer>
  )
}
