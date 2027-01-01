import { useEffect, useState } from 'react'
import About from './components/About.jsx'
import Contact from './components/Contact.jsx'
import Education from './components/Education.jsx'
import Experience from './components/Experience.jsx'
import Footer from './components/Footer.jsx'
import Hero from './components/Hero.jsx'
import Nav from './components/Nav.jsx'
import ProjectList from './components/ProjectList.jsx'
import Stack from './components/Stack.jsx'
import Trades from './components/Trades.jsx'
import { useInvitation } from './hooks/useInvitation.js'
import { scrollBehavior } from './strings/motion.js'

export default function App() {
  const [filter, setFilter] = useState('all')
  const [opened, setOpened] = useState([])
  // Set when a project is opened from the name: the page then scrolls to it.
  const [target, setTarget] = useState(null)
  const inviting = useInvitation('top')

  function toggleProject({ id }) {
    setOpened((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]))
  }

  function openFromName({ id }) {
    setFilter('all')
    setOpened([id])
    setTarget({ id })
  }

  function showTrade(key) {
    setFilter(key)
    document.getElementById('projets').scrollIntoView()
  }

  useEffect(() => {
    if (!target) return
    const item = document.getElementById(`projet-${target.id}`)
    // The panels above are about to close: leave their height out.
    let closing = 0
    for (let other = item.previousElementSibling; other; other = other.previousElementSibling) {
      closing += other.querySelector('.panel').offsetHeight
    }
    item.querySelector('button').focus({ preventScroll: true })
    window.scrollTo({ top: item.getBoundingClientRect().top + window.scrollY - closing - 90, behavior: scrollBehavior() })
  }, [target])

  return (
    <>
      <a className="skip" href="#projets">Aller au contenu</a>
      <Nav inviting={inviting} />
      <main>
        <Hero onOpen={openFromName} inviting={inviting} />
        <ProjectList filter={filter} onFilter={setFilter} opened={opened} onToggle={toggleProject} />
        <Trades onSelect={showTrade} />
        <Experience />
        <Education />
        <Stack />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
