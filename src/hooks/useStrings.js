import { useEffect, useRef } from 'react'
import { createStrings, imageLayout } from '../strings/engine.js'

// Ties a string drawing to a canvas. `draw` must keep the same identity between
// renders (module constant or motifFor): a new one morphs into the next drawing.
export function useStrings({ count, draw, spread = false }) {
  const canvasRef = useRef(null)
  const stringsRef = useRef(null)
  const shownRef = useRef(draw)

  useEffect(() => {
    const strings = createStrings(canvasRef.current, { count, spread, layout: imageLayout(shownRef.current) })
    stringsRef.current = strings
    return () => {
      stringsRef.current = null
      strings.destroy()
    }
  }, [count, spread])

  useEffect(() => {
    if (shownRef.current === draw) return
    shownRef.current = draw
    stringsRef.current.setLayout(imageLayout(draw))
  }, [draw])

  return canvasRef
}
