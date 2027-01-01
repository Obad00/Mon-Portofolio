// Plucked strings computed on the fly (Karplus-Strong): no audio file.
// Browsers only allow sound after a click, a tap or a key press, so the context
// is created by the first of these, and the page then plays one greeting chord.
const STORAGE_KEY = 'son'
const SCALE = [0, 2, 4, 5, 7, 9, 11]
const LOWEST = 130.81
const STEPS = 17
const LENGTH = 2.2
const CHORD = [0, 2, 4, 7]

const readChoice = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'non'
  } catch {
    return true
  }
}

let context = null
let output = null
let enabled = readChoice()
let greeted = false
const buffers = new Map()
const listeners = new Set()
const greetListeners = new Set()

const frequency = (step) => LOWEST * 2 ** ((SCALE[step % 7] + 12 * Math.floor(step / 7)) / 12)

function bufferFor(step) {
  if (buffers.has(step)) return buffers.get(step)
  const rate = context.sampleRate
  const period = Math.round(rate / frequency(step))
  const buffer = context.createBuffer(1, Math.round(rate * LENGTH), rate)
  const data = buffer.getChannelData(0)
  let noise = 0
  for (let i = 0; i < period; i++) {
    noise = noise * 0.5 + (Math.random() * 2 - 1) * 0.5
    data[i] = noise
  }
  for (let i = period; i < data.length; i++) data[i] = 0.4985 * (data[i - period] + data[i - period + 1])
  buffers.set(step, buffer)
  return buffer
}

const isRunning = () => context?.state === 'running'

// `position` goes from 0 (top string, high note) to 1 (bottom string, low note).
export function play(position, volume = 0.5, delay = 0) {
  if (!enabled || !isRunning() || document.hidden) return
  const step = Math.round((1 - Math.min(1, Math.max(0, position))) * (STEPS - 1))
  const at = context.currentTime + delay
  const source = context.createBufferSource()
  const gain = context.createGain()
  source.buffer = bufferFor(step)
  gain.gain.setValueAtTime(Math.min(0.55, volume), at)
  gain.gain.linearRampToValueAtTime(0, at + LENGTH - 0.1)
  source.connect(gain).connect(output)
  source.start(at)
}

function greet() {
  greeted = true
  CHORD.forEach((step, i) => {
    const position = 1 - step / (STEPS - 1)
    const delay = i * 0.11
    play(position, 0.5, delay)
    for (const listener of greetListeners) listener(position, delay * 1000)
  })
}

async function wake() {
  if (!enabled || (greeted && isRunning())) return
  if (!context) {
    context = new AudioContext()
    output = context.createGain()
    output.connect(context.destination)
  }
  if (!isRunning()) await context.resume()
  // The choice may have changed while the browser was starting the sound.
  if (enabled && isRunning() && !greeted) greet()
}

const wakeSafely = () => {
  wake().catch(() => {})
}

export const isEnabled = () => enabled

// True while the next click only serves to start the sound.
export const isWaiting = () => enabled && !greeted

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function onGreet(listener) {
  greetListeners.add(listener)
  return () => greetListeners.delete(listener)
}

export function toggle() {
  const asleep = !isRunning()
  // Sound is on by default but not started yet: the first press starts it.
  enabled = enabled && asleep ? true : !enabled
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? 'oui' : 'non')
  } catch {
    // Private browsing: the choice only lasts for this visit.
  }
  for (const listener of listeners) listener()
  if (!enabled) {
    context?.suspend()
    return
  }
  greeted = false
  wakeSafely()
}

// Starts listening for the first gesture. Returns the cleanup.
export function startSound() {
  const gestures = ['pointerup', 'click', 'keydown']
  const onGesture = (event) => {
    if (!event.target.closest?.('[data-sound-toggle]')) wakeSafely()
  }
  const onVisibility = () => {
    if (!context) return
    if (document.hidden) context.suspend()
    else if (enabled) context.resume()
  }
  for (const type of gestures) window.addEventListener(type, onGesture)
  document.addEventListener('visibilitychange', onVisibility)
  return () => {
    for (const type of gestures) window.removeEventListener(type, onGesture)
    document.removeEventListener('visibilitychange', onVisibility)
    context?.suspend()
  }
}
