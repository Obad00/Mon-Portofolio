import { useEffect, useRef } from 'react'
import { createEdge, EDGE } from '../strings/lines.js'

// The top edge of a section is a string too. Its color is the section background.
export default function SectionEdge() {
  const ref = useRef(null)
  useEffect(() => createEdge(ref.current), [])

  return (
    <svg className="edge" viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true">
      <path d={EDGE} ref={ref} />
    </svg>
  )
}
