// Every project is a string that joins the bundle of its trade, and thickens on
// the way. The strings grow with the scroll position, never on their own.
import { fitCanvas, prefersReducedMotion, readColors } from './motion.js'
import { play } from './sound.js'

const CURVE_STEPS = 40
const THIN = 1.5

const mix = (from, to, amount) => {
  const channel = (color, i) => parseInt(color.slice(1 + i * 2, 3 + i * 2), 16)
  const value = (i) => Math.round(channel(from, i) + (channel(to, i) - channel(from, i)) * amount)
  return `rgb(${value(0)} ${value(1)} ${value(2)})`
}

// '#fff' → '#ffffff': the build shortens the colors of tokens.css.
const fullHex = (color) => (color.length === 4 ? `#${[...color.slice(1)].map((c) => c + c).join('')}` : color)

// Vertical center of each trade, from 0 to 1: the more projects, the more room.
export function tradePositions(trades) {
  const weight = (trade) => trade.total + 6
  const sum = trades.reduce((total, trade) => total + weight(trade), 0)
  let before = 0
  return trades.map((trade) => {
    const center = (before + weight(trade) / 2) / sum
    before += weight(trade)
    return center
  })
}

// items: [{ label, trade }], trades: [{ key, total }]
export function createBundles(canvas, { items, trades, onProject }) {
  const context = canvas.getContext('2d')
  const positions = tradePositions(trades)
  let colors = null
  let size = null
  let progress = 0
  let trade = null
  let hovered = -1
  let raf = 0

  function draw() {
    raf = 0
    if (!size) return
    const { width, height } = size
    const narrow = width < 700
    const startX = narrow ? 112 : 215
    const endX = narrow ? width - 4 : width * 0.67
    const thick = narrow ? 8 : 9
    const gap = thick * 1.45
    const seen = {}

    context.clearRect(0, 0, width, height)
    context.font = `500 ${narrow ? 13.5 : 17}px Figtree, system-ui, sans-serif`
    context.textBaseline = 'middle'
    context.lineCap = 'round'

    items.forEach((item, i) => {
      const t = trades.findIndex(({ key }) => key === item.trade)
      if (t < 0) return
      const rank = (seen[item.trade] = (seen[item.trade] ?? -1) + 1)
      const y = ((i + 0.5) / items.length) * height
      const center = Math.min(height - 8, positions[t] * height)
      const endY = center + (rank - (trades[t].total - 1) / 2) * gap
      const lit = trade === item.trade || hovered === i
      const shown = prefersReducedMotion() ? 1 : Math.min(1, Math.max(0, progress * 1.5 - (i / items.length) * 0.5))

      context.fillStyle = lit ? colors.accent : colors.stroke
      context.fillText(narrow && item.label.length > 13 ? item.label.split(' ')[0] : item.label, 0, y)

      const pointAt = (u) => {
        const v = 1 - u
        const span = endX - startX
        return [
          startX * v ** 3 + 3 * (startX + span * 0.5) * v * v * u + 3 * (startX + span * 0.45) * v * u * u + endX * u ** 3,
          y * (v ** 3 + 3 * v * v * u) + endY * (3 * v * u * u + u ** 3),
        ]
      }
      let from = pointAt(0)
      for (let step = 1; step <= CURVE_STEPS; step++) {
        const u = (step / CURVE_STEPS) * shown
        const to = pointAt(u)
        const swell = Math.max(0, (u - 0.45) / 0.55)
        context.beginPath()
        context.moveTo(...from)
        context.lineTo(...to)
        context.lineWidth = THIN + (thick - THIN) * swell * swell
        context.strokeStyle = lit ? colors.accent : mix(colors.string, colors.stroke, Math.min(1, swell * 2.2))
        context.stroke()
        from = to
      }
    })
  }

  const request = () => {
    if (!raf) raf = requestAnimationFrame(draw)
  }

  function measure() {
    size = fitCanvas(canvas, context)
    const read = readColors(canvas)
    colors = { string: fullHex(read.string), stroke: fullHex(read.stroke), accent: read.accent }
    onScroll()
    draw()
  }

  function onScroll() {
    const box = canvas.getBoundingClientRect()
    const next = Math.max(progress, Math.min(1, (window.innerHeight - box.top - 60) / (box.height * 0.85)))
    if (next === progress) return
    progress = next
    request()
  }

  function setProject(index) {
    if (index === hovered) return
    hovered = index
    if (index >= 0) {
      play(items.length > 1 ? index / (items.length - 1) : 0, 0.3)
      onProject?.(index)
    }
    request()
  }

  const projectAt = (event) => {
    const box = canvas.getBoundingClientRect()
    const overNames = event.clientX - box.left < box.width * 0.3
    const index = Math.floor(((event.clientY - box.top) / box.height) * items.length)
    return overNames ? Math.min(items.length - 1, Math.max(0, index)) : -1
  }
  const onPointerMove = (event) => setProject(projectAt(event))
  const onPointerDown = (event) => {
    hovered = -1
    setProject(projectAt(event))
  }
  const onPointerLeave = () => setProject(-1)

  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointerleave', onPointerLeave)
  const resize = new ResizeObserver(measure)
  resize.observe(canvas)
  const sight = new IntersectionObserver(([entry]) => {
    window.removeEventListener('scroll', onScroll)
    if (!entry.isIntersecting) return
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
  })
  sight.observe(canvas)
  let destroyed = false
  document.fonts.ready.then(() => {
    if (!destroyed) request()
  })

  return {
    setTrade(key) {
      trade = key
      request()
    },
    destroy() {
      destroyed = true
      cancelAnimationFrame(raf)
      resize.disconnect()
      sight.disconnect()
      window.removeEventListener('scroll', onScroll)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointerleave', onPointerLeave)
    },
  }
}
