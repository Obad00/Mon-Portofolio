// The string engine: horizontal strings that get thicker where they draw
// something, and that vibrate when plucked. Framework-free.
//
//   layout(width, height, count) → { thickness, pitch, rows: [{ y, segments: [[from, to]] }] }
//
// Nothing runs at rest: the frame loop stops once the last string is still, and
// while the canvas is off screen.
import { fitCanvas, prefersReducedMotion, readColors } from './motion.js'
import { play } from './sound.js'

const MODES = 9
const RING = 3200
const SAMPLE = 7
const THIN = 1.5

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

// Turns a filled shape into strings: one row of pixels is read per string.
export function imageLayout(draw, ratio = 0.64) {
  return (width, height, count) => {
    const source = document.createElement('canvas')
    source.width = width
    source.height = height
    const context = source.getContext('2d', { willReadFrequently: true })
    draw(context, width, height)
    const pixels = context.getImageData(0, 0, width, height).data
    const pitch = height / count
    const thickness = pitch * ratio

    const rows = Array.from({ length: count }, (_, i) => {
      const y = pitch * (i + 0.5)
      const line = Math.min(height - 1, Math.round(y)) * width
      return { y, segments: segmentsOf((x) => pixels[(line + x) * 4 + 3] > 110, width, 1, thickness) }
    })
    return { pitch, thickness, rows }
  }
}

// Scans [0, length] and returns the filled parts, shortened by the round caps.
export function segmentsOf(isFilled, length, step, thickness, toX = (value) => value) {
  const segments = []
  let start = -1
  for (let at = 0; at <= length + step; at += step) {
    const filled = at < length && isFilled(at)
    if (filled && start < 0) start = at
    if (!filled && start >= 0) {
      const from = toX(start) + thickness / 2
      const to = toX(at) - thickness / 2
      const middle = (from + to) / 2
      if (at - start > step * 2) segments.push(to > from ? [from, to] : [middle - 0.1, middle + 0.1])
      start = -1
    }
  }
  return segments
}

export function createStrings(canvas, options) {
  const {
    count,
    layout: initialLayout,
    intro = { duration: 900, speed: 1.6, stagger: 0.6, delay: 300, gap: 40, strength: 5 },
    spread = false,
    keepActive = false,
    strengthOf = () => 10,
    volumeOf = (strength) => strength / 30,
    maxStrength = (pitch) => pitch * 0.75,
    onActive,
  } = options

  const context = canvas.getContext('2d')
  const strings = Array.from({ length: count }, () => ({ y: 0, modes: [], at: -Infinity, from: [], to: [] }))
  let layout = initialLayout
  let colors = readColors(canvas)
  let width = 0
  let height = 0
  let pitch = 1
  let thickness = 1
  let active = -1
  let visible = false
  let shownAt = 0
  let raf = 0
  let lastY = null
  let destroyed = false

  function measure() {
    const size = fitCanvas(canvas, context)
    if (!size) return
    width = size.width
    height = size.height
    colors = readColors(canvas)
    applyLayout()
    draw()
    wake()
  }

  function applyLayout() {
    const next = layout(width, height, count)
    pitch = next.pitch
    thickness = next.thickness
    next.rows.forEach((row, i) => {
      strings[i].y = row.y
      strings[i].to = row.segments
    })
  }

  // Sum of damped standing waves: how far the string is from rest at x.
  function offset(string, x, elapsed) {
    let sum = 0
    for (let k = 0; k < string.modes.length; k++) {
      sum +=
        string.modes[k] *
        Math.sin(((k + 1) * Math.PI * x) / width) *
        Math.cos((k + 1) * elapsed * 0.021) *
        Math.exp(-elapsed * (0.0014 + k * 0.0007))
    }
    return sum
  }

  // Draws one frame. Returns true while something is still moving.
  function draw() {
    const now = performance.now()
    const progress = prefersReducedMotion() ? 1 : shownAt ? Math.min(1, (now - shownAt) / intro.duration) : 0
    let moving = shownAt > 0 && progress < 1

    context.clearRect(0, 0, width, height)
    context.lineCap = 'round'
    context.lineJoin = 'round'

    strings.forEach((string, i) => {
      const elapsed = now - string.at
      const ringing = elapsed >= 0 && elapsed < RING
      if (elapsed < RING) moving = true

      const yAt = (x) => (ringing ? string.y + offset(string, x, elapsed) : string.y)
      const stroke = (from, to, lineWidth, color) => {
        context.beginPath()
        context.moveTo(from, yAt(from))
        if (ringing) for (let x = from + SAMPLE; x < to; x += SAMPLE) context.lineTo(x, yAt(x))
        context.lineTo(to, yAt(to))
        context.lineWidth = lineWidth
        context.strokeStyle = color
        context.stroke()
      }
      const thicken = (segments, amount) => {
        if (amount <= 0.01) return
        for (const [from, to] of segments) {
          const middle = (from + to) / 2
          const half = ((to - from) / 2) * amount
          stroke(middle - half, middle + half, Math.max(THIN, thickness * amount), i === active ? colors.accent : colors.stroke)
        }
      }

      stroke(0, width, THIN, i === active ? colors.accent : colors.string)
      const local = clamp(progress * intro.speed - (i / count) * intro.stagger, 0, 1)
      const eased = 1 - (1 - local) ** 3
      if (string.from.length) thicken(string.from, 1 - Math.min(1, eased * 2))
      thicken(string.to, eased)
    })
    return moving
  }

  function wake() {
    if (raf || destroyed || !visible) return
    raf = requestAnimationFrame(function frame() {
      raf = draw() && visible ? requestAnimationFrame(frame) : 0
    })
  }

  function pluck(index, x, strength, delay = 0) {
    const string = strings[index]
    if (!string || !width || prefersReducedMotion()) return
    const at = clamp(x / width, 0.05, 0.95)
    const amplitude = Math.min(strength, maxStrength(pitch))
    string.modes = Array.from({ length: MODES }, (_, k) => {
      const n = k + 1
      return (amplitude * 6 * Math.sin(n * Math.PI * at)) / (n * n * Math.PI * Math.PI * at * (1 - at))
    })
    string.at = performance.now() + delay
    wake()
  }

  function strike(index, x, strength, volume = volumeOf(strength)) {
    pluck(index, x, strength)
    play(count > 1 ? index / (count - 1) : 0, volume)
    if (!spread) return
    // The wave travels from string to string.
    for (let k = 1; k < count; k++) {
      pluck(index - k, x, strength * 0.9 ** k, k * 70)
      pluck(index + k, x, strength * 0.9 ** k, k * 70)
    }
  }

  function setActive(index) {
    if (index === active) return
    active = index
    onActive?.(index)
    wake()
  }

  const nearest = (y) =>
    strings.reduce((best, string, i) => (Math.abs(string.y - y) < Math.abs(strings[best].y - y) ? i : best), 0)

  const pointIn = (event) => {
    const box = canvas.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }

  function onPointerMove(event) {
    const { x, y } = pointIn(event)
    if (lastY !== null) {
      const now = performance.now()
      strings.forEach((string, i) => {
        const crossed = (lastY - string.y) * (y - string.y) < 0
        if (crossed && (!spread || now - string.at > 260)) strike(i, x, strengthOf(Math.abs(y - lastY)))
      })
    }
    lastY = y
    setActive(nearest(y))
  }

  function onPointerLeave() {
    lastY = null
    if (!keepActive) setActive(-1)
  }

  function onPointerDown(event) {
    const { x, y } = pointIn(event)
    const index = nearest(y)
    strike(index, x, 13, 0.45)
    lastY = y
    setActive(index)
  }

  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerleave', onPointerLeave)
  canvas.addEventListener('pointerdown', onPointerDown)

  const resize = new ResizeObserver(measure)
  resize.observe(canvas)

  const sight = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting
      if (!visible) {
        cancelAnimationFrame(raf)
        raf = 0
        return
      }
      if (!shownAt) {
        shownAt = performance.now()
        strings.forEach((_, i) => pluck(i, width * 0.3, intro.strength, intro.delay + i * intro.gap))
      }
      wake()
    },
    { threshold: 0.2 },
  )
  sight.observe(canvas)

  // Words drawn before the font is ready would use a fallback: read them again.
  document.fonts
    .load('900 100px Figtree')
    .then(() => {
      if (!destroyed) measure()
    })
    .catch(() => {})

  return {
    pluck: (index, ratio, strength, delay) => pluck(index, width * ratio, strength, delay),
    isVisible: () => visible,
    // Morphs the current drawing into another one.
    setLayout(next) {
      layout = next
      if (!width) return
      for (const string of strings) string.from = string.to
      applyLayout()
      if (shownAt) {
        shownAt = performance.now()
        strings.forEach((_, i) => pluck(i, width * 0.5, 4, i * 14))
      }
      draw()
      wake()
    },
    destroy() {
      destroyed = true
      cancelAnimationFrame(raf)
      resize.disconnect()
      sight.disconnect()
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('pointerdown', onPointerDown)
    },
  }
}
