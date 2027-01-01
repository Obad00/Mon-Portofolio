// Small helpers shared by every string drawing. No React here.
const query = window.matchMedia('(prefers-reduced-motion: reduce)')

// Read at call time, so a change of the system setting applies right away.
export const prefersReducedMotion = () => query.matches

export const scrollBehavior = () => (query.matches ? 'auto' : 'smooth')

// Calls `frame(elapsed)` on every frame for `duration` ms, then `end()` once.
// Returns a function that stops everything and restores the resting state.
export function animate(duration, frame, end) {
  const start = performance.now()
  let raf = requestAnimationFrame(function tick(now) {
    const elapsed = Math.max(0, now - start)
    if (elapsed >= duration) {
      raf = 0
      end()
      return
    }
    frame(elapsed)
    raf = requestAnimationFrame(tick)
  })
  return () => {
    if (!raf) return
    cancelAnimationFrame(raf)
    raf = 0
    end()
  }
}

// Sizes a canvas for the screen density. Returns its CSS size, or null when hidden.
export function fitCanvas(canvas, context) {
  const width = Math.round(canvas.clientWidth)
  const height = Math.round(canvas.clientHeight)
  if (width < 2 || height < 2) return null
  const density = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = Math.round(width * density)
  canvas.height = Math.round(height * density)
  context.setTransform(density, 0, 0, density, 0, 0)
  return { width, height }
}

// Colors come from tokens.css: each section can override them for its background.
export function readColors(element) {
  const style = getComputedStyle(element)
  const read = (name) => style.getPropertyValue(name).trim()
  return { string: read('--string'), stroke: read('--stroke'), accent: read('--gold') }
}
