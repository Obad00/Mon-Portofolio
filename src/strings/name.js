// The name in the hero: one string per project, shared between two words.
import { createStrings, segmentsOf } from './engine.js'
import { prefersReducedMotion } from './motion.js'
import { isWaiting, onGreet } from './sound.js'

// Letters drawn for this name, 100 high: [width, path].
const LETTERS = {
  A: [98, 'M0 100L34 0H64L98 100H69L63 80H35L29 100ZM49 24L39 60H59Z'],
  D: [90, 'M0 0H44C73 0 90 20 90 50S73 100 44 100H0ZM29 24H43C55 24 61 34 61 50S55 76 43 76H29Z'],
  M: [116, 'M0 100V0H31L58 46L85 0H116V100H88V44L66 82H50L28 44V100Z'],
  B: [86, 'M0 0H49C70 0 82 10 82 27C82 38 76 45 67 48C79 52 86 60 86 73C86 90 72 100 51 100H0ZM28 22H45C52 22 55 26 55 31S52 41 45 41H28ZM28 60H48C55 60 58 64 58 69S55 78 48 78H28Z'],
  O: [102, 'M51 0C82 0 102 20 102 50S82 100 51 100S0 80 0 50S20 0 51 0ZM51 25C65 25 73 35 73 50S65 75 51 75S29 65 29 50S37 25 51 25Z'],
}
const SPACING = 11
const WORDS = ['ADAMA', 'DABO']

const widthOf = (text) => [...text].reduce((sum, letter) => sum + LETTERS[letter][0] + SPACING, -SPACING)

// ADAMA sits on the left margin, DABO on the right one.
const startOf = (w, width, gutter, scale) => (w === 0 ? gutter : width - gutter - widthOf(WORDS[w]) * scale)

// The first word takes the extra string when the count is odd.
const split = (count) => [Math.ceil(count / 2), Math.floor(count / 2)]

export function nameLayout(width, height, count) {
  const gutter = Math.max(18, window.innerWidth * 0.04)
  const rowsPerWord = split(count)
  const scale = Math.min((width - 2 * gutter) / widthOf(WORDS[0]), (height / 330) * 1.25)
  const pitch = Math.min((height - 34) / (count + 0.5), (scale * 210) / rowsPerWord[0])
  const top = (height - pitch * (count + 0.5)) / 2 + pitch / 2
  const thickness = pitch * 0.66
  const context = document.createElement('canvas').getContext('2d')

  const rows = WORDS.flatMap((text, w) =>
    Array.from({ length: rowsPerWord[w] }, (_, line) => {
      const level = ((line + 0.5) / rowsPerWord[w]) * 100
      const segments = []
      let left = startOf(w, width, gutter, scale)
      for (const letter of text) {
        const [letterWidth, d] = LETTERS[letter]
        const path = new Path2D(d)
        const start = left
        segments.push(
          ...segmentsOf(
            (x) => context.isPointInPath(path, x, level, 'evenodd'),
            letterWidth,
            0.5,
            thickness,
            (x) => start + x * scale,
          ),
        )
        left += (letterWidth + SPACING) * scale
      }
      const index = w * rowsPerWord[0] + line
      return { y: top + index * pitch + w * pitch * 0.5, segments }
    }),
  )
  return { pitch, thickness, rows }
}

const INTRO = { duration: 1500, speed: 1.7, stagger: 0.714, delay: 500, gap: 55, strength: 6 }

// After the arrival, a few strings pluck themselves to show they can be played.
const HINTS = 3
const HINT_EVERY = 4000
const INTERACTIONS = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll']

export function createName(canvas, { count, onActive, onOpen }) {
  let active = -1
  let onlyStartsSound = false

  const strings = createStrings(canvas, {
    count,
    layout: nameLayout,
    intro: INTRO,
    keepActive: true,
    strengthOf: (distance) => Math.min(15, 4 + distance * 0.35),
    volumeOf: (strength) => strength / 28,
    maxStrength: () => 15,
    onActive(index) {
      active = index
      onActive(index)
    },
  })

  // Capture phase, before the string plays and starts the sound: that first click
  // must not open a project.
  const onPointerDown = () => {
    onlyStartsSound = isWaiting()
  }
  const onClick = (event) => {
    if (event.pointerType === 'mouse' && !onlyStartsSound && active >= 0) onOpen(active)
  }
  canvas.addEventListener('pointerdown', onPointerDown, { capture: true })
  canvas.addEventListener('click', onClick)

  const stopGreeting = onGreet((position, delay) => {
    strings.pluck(Math.round(position * (count - 1)), 0.4, 9, delay)
  })

  let hints = 0
  let timer = 0
  const stopHints = () => {
    window.clearTimeout(timer)
    for (const type of INTERACTIONS) window.removeEventListener(type, stopHints)
    canvas.removeEventListener('pointermove', stopHints)
  }
  const hint = () => {
    if (prefersReducedMotion() || hints >= HINTS) {
      stopHints()
      return
    }
    hints += 1
    if (strings.isVisible() && !document.hidden) {
      strings.pluck(Math.floor(Math.random() * count), 0.2 + Math.random() * 0.6, 7)
    }
    timer = window.setTimeout(hint, HINT_EVERY)
  }
  if (!prefersReducedMotion()) {
    for (const type of INTERACTIONS) window.addEventListener(type, stopHints, { passive: true })
    canvas.addEventListener('pointermove', stopHints)
    timer = window.setTimeout(hint, INTRO.delay + count * INTRO.gap + HINT_EVERY)
  }

  return () => {
    stopHints()
    stopGreeting()
    canvas.removeEventListener('pointerdown', onPointerDown, { capture: true })
    canvas.removeEventListener('click', onClick)
    strings.destroy()
  }
}
