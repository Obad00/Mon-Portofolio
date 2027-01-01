import { useEffect, useRef, useState } from 'react'
import { experience } from '../data/experience.js'
import { scrollBehavior } from '../strings/motion.js'
import { play } from '../strings/sound.js'

const YEAR_WIDTH = 38

// Today as a decimal year: 2026.5 is the middle of 2026.
function today() {
  const now = new Date()
  const year = now.getFullYear()
  const start = new Date(year, 0, 1)
  return year + (now - start) / (new Date(year + 1, 0, 1) - start)
}

// The axis goes from the first job to today, not to the end of the year.
const START = Math.floor(Math.min(...experience.map((job) => job.span[0])))
const END = Math.max(today(), START + 1)
const ratio = (year) => (Math.min(END, Math.max(START, year)) - START) / (END - START)
const positionOf = (index) => index / Math.max(1, experience.length - 1)
const percent = (value) => `${(value * 100).toFixed(2)}%`

// Keeps the years that fit: no overlap, and nothing past the right edge.
function yearsFor(width) {
  const years = []
  let free = 0
  for (let year = START; year < END; year++) {
    const left = ratio(year) * width
    if (left < free || left + YEAR_WIDTH > width) continue
    years.push(year)
    free = left + YEAR_WIDTH
  }
  return years
}

const whenOf = ({ from, to }) => {
  if (!to) return from
  // "Novembre" is a month of the same year, "Présent" or "Janv. 2026" an end.
  const sameYear = to !== 'Présent' && !/\d/.test(to)
  return `${from}${sameYear ? ', ' : ' – '}${to.toLowerCase()}`
}

export default function Timeline() {
  const axisRef = useRef(null)
  const listRef = useRef(null)
  const [years, setYears] = useState([])
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const resize = new ResizeObserver(([entry]) => setYears(yearsFor(entry.contentRect.width)))
    resize.observe(axisRef.current)
    return () => resize.disconnect()
  }, [])

  // The bar of the job being read lights up. Listens only while the list is on screen.
  useEffect(() => {
    const list = listRef.current
    const follow = () => {
      const line = window.innerHeight * 0.52
      let next = 0
      ;[...list.children].forEach((item, i) => {
        if (item.getBoundingClientRect().top < line) next = i
      })
      setCurrent(next)
    }
    const sight = new IntersectionObserver(([entry]) => {
      window.removeEventListener('scroll', follow)
      if (!entry.isIntersecting) return
      window.addEventListener('scroll', follow, { passive: true })
      follow()
    })
    sight.observe(list)
    return () => {
      sight.disconnect()
      window.removeEventListener('scroll', follow)
    }
  }, [])

  function goTo(index) {
    const box = listRef.current.children[index].getBoundingClientRect()
    play(positionOf(index), 0.4)
    window.scrollTo({
      top: box.top + window.scrollY - window.innerHeight * 0.5 + Math.min(box.height / 2, window.innerHeight * 0.2),
      behavior: scrollBehavior(),
    })
  }

  return (
    <div className="timeline">
      <div className="bars">
        <div className="axis" ref={axisRef} aria-hidden="true">
          {years.map((year) => (
            <span key={year} style={{ left: percent(ratio(year)) }}>{year}</span>
          ))}
        </div>
        {experience.map((job, i) => {
          const start = ratio(job.span[0])
          const end = ratio(job.span[1] ?? END)
          return (
            <button
              key={`${job.org}-${job.from}`}
              type="button"
              className={i === current ? 'on' : undefined}
              aria-label={`${job.role}, ${job.org}`}
              data-note={positionOf(i)}
              onClick={() => goTo(i)}
            >
              <span>{job.org.split(' · ')[0]}</span>
              <b style={{ '--start': percent(start), '--length': percent(end - start) }} />
            </button>
          )
        })}
      </div>

      <ol className="jobs" ref={listRef}>
        {experience.map((job, i) => (
          <li key={`${job.org}-${job.from}`} className={i === current ? 'on' : undefined}>
            <div className="when">{whenOf(job)}</div>
            <h3>{job.role}</h3>
            <div className="org">{job.org}</div>
            <ul>
              {job.pts.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  )
}
