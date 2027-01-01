// Strings drawn as SVG paths: the line under each project and the section edges.
import { animate, prefersReducedMotion } from './motion.js'

export const LINE = 'M0 20H1000'
export const EDGE = 'M0 39H1000V41H0Z'

// Each function returns a stop function that puts the path back at rest.
export function vibrateLine(path) {
  if (prefersReducedMotion()) return () => {}
  return animate(
    1500,
    (t) => {
      let d = 'M0 20'
      for (let x = 20; x <= 1000; x += 20) {
        let y = 0
        for (let n = 1; n < 5; n++) {
          y +=
            (11 / n ** 1.6) *
            Math.sin((n * Math.PI * x) / 1000) *
            Math.sin(n * 1.1) *
            Math.cos(n * t * 0.024) *
            Math.exp(-t * (0.0024 + n * 0.0008))
        }
        d += `L${x} ${(20 + y).toFixed(2)}`
      }
      path.setAttribute('d', d)
    },
    () => path.setAttribute('d', LINE),
  )
}

function waveEdge(path) {
  return animate(
    2400,
    (t) => {
      let d = 'M0 40'
      for (let x = 0; x <= 1000; x += 20) {
        const wave =
          Math.sin((Math.PI * x) / 1000) * 26 * Math.cos(t * 0.011) + Math.sin((Math.PI * x) / 500) * 9 * Math.cos(t * 0.022)
        d += `L${x} ${(40 + wave * Math.exp(-t * 0.0021)).toFixed(2)}`
      }
      path.setAttribute('d', `${d}L1000 41V80H0V41Z`)
    },
    () => path.setAttribute('d', EDGE),
  )
}

// The edge waves each time it scrolls into view. Returns the cleanup.
export function createEdge(path) {
  let stop = () => {}
  const sight = new IntersectionObserver(
    ([entry]) => {
      stop()
      stop = entry.isIntersecting && !prefersReducedMotion() ? waveEdge(path) : () => {}
    },
    { rootMargin: '0px 0px -18% 0px' },
  )
  sight.observe(path.ownerSVGElement)
  return () => {
    sight.disconnect()
    stop()
  }
}
