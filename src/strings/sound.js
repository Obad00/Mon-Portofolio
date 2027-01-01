// Plucked strings computed on the fly (Karplus-Strong): no audio file.
//
// Browsers keep the sound blocked until a click, a tap or a key press. To answer
// that first gesture at once, the context and the notes are prepared while the
// page is idle, and the first note is scheduled without waiting for the context:
// its clock is stopped until then, so the note starts as soon as it runs.
const STORAGE_KEY = 'son'
const SCALE = [0, 2, 4, 5, 7, 9, 11]
const LOWEST = 130.81
const STEPS = 17
const LENGTH = 2.2
const CHORD = [0, 2, 4, 7]
const CHORD_GAP = 0.11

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
// True once the page has made its first sound.
let greeted = false
// True once a press has tried to start it, even if the device has no sound output.
let attempted = false
// Notes of the current gesture, scheduled while the context is still blocked.
let pending = []
let pendingChord = false
// True while the browser is dispatching a pointerdown or a keydown.
let inGesture = false
// True from the first press or key: before it, only a browser that allows sound
// on this site lets the context run.
let gestured = false
// Note already played by the first press, so that its click does not repeat it.
let answered = null
let idle = 0
const buffers = new Map()
const listeners = new Set()
const greetListeners = new Set()

const whenIdle = (task) =>
  window.requestIdleCallback ? window.requestIdleCallback(task, { timeout: 1500 }) : window.setTimeout(task, 50)
const cancelIdle = (id) => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : window.clearTimeout(id))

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

const notify = () => {
  for (const listener of listeners) listener()
}

function markHeard() {
  if (greeted) return
  greeted = true
  notify()
}

function connectOutput() {
  // A new output also drops what was still ringing on the previous one.
  output?.disconnect()
  output = context.createGain()
  output.connect(context.destination)
}

function ensureContext() {
  if (context) return
  context = new AudioContext({ latencyHint: 'interactive' })
  context.addEventListener('statechange', onStateChange)
  connectOutput()
}

// Prepares the context, then one note per idle period: the page stays smooth.
function prepare() {
  cancelIdle(idle)
  if (!enabled) return
  idle = whenIdle(() => {
    ensureContext()
    const missing = Array.from({ length: STEPS }, (_, step) => step).find((step) => !buffers.has(step))
    if (missing === undefined) return
    bufferFor(missing)
    prepare()
  })
}

const stepOf = (position) => Math.round((1 - Math.min(1, Math.max(0, position))) * (STEPS - 1))

function schedule(step, volume, delay) {
  const at = context.currentTime + delay
  const source = context.createBufferSource()
  const gain = context.createGain()
  source.buffer = bufferFor(step)
  gain.gain.setValueAtTime(Math.min(0.55, volume), at)
  gain.gain.linearRampToValueAtTime(0, at + LENGTH - 0.1)
  source.connect(gain).connect(output)
  source.start(at)
  if (!isRunning()) pending.push(source)
}

function dropPending() {
  for (const source of pending) {
    source.stop()
    source.disconnect()
  }
  pending = []
  pendingChord = false
}

// `position` goes from 0 (top string, high note) to 1 (bottom string, low note).
export function play(position, volume = 0.5) {
  if (!enabled || document.hidden) return
  const step = stepOf(position)
  const repeated = answered?.step === step && performance.now() - answered.at < 600
  answered = null
  if (repeated) return
  if (isRunning()) {
    markHeard()
    schedule(step, volume, 0)
    return
  }
  // Blocked: only the string under the current gesture may wait. Anything else
  // would pile up and play all at once later.
  if (!inGesture) return
  dropPending()
  schedule(step, volume, 0)
}

function playChord() {
  dropPending()
  for (const [i, step] of CHORD.entries()) schedule(step, 0.5, i * CHORD_GAP)
  if (isRunning()) announceChord()
  else pendingChord = true
}

// Lets the hero pluck the strings of the chord.
function announceChord() {
  markHeard()
  for (const [i, step] of CHORD.entries()) {
    for (const listener of greetListeners) listener(1 - step / (STEPS - 1), i * CHORD_GAP * 1000)
  }
}

function onStateChange() {
  if (!isRunning()) return
  if (!gestured) markHeard()
  if (pendingChord) announceChord()
  if (pending.length > 0) markHeard()
  pending = []
  pendingChord = false
}

// Must be called from a gesture. The browser may refuse: the next one tries again.
function unlock() {
  ensureContext()
  if (!isRunning()) context.resume().catch(() => {})
}

// 'waiting': wanted, but the browser keeps it blocked until the first gesture.
export const getStatus = () => (!enabled ? 'off' : greeted ? 'on' : 'waiting')

// True while the next click only serves to start the sound.
export const isWaiting = () => enabled && !greeted && !attempted

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function onGreet(listener) {
  greetListeners.add(listener)
  return () => greetListeners.delete(listener)
}

export function toggle() {
  // Sound is on by default but not heard yet: the first press starts it. The state
  // of the context says nothing here, Safari may start it on its own.
  enabled = isWaiting() || !enabled
  attempted = true
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? 'oui' : 'non')
  } catch {
    // Private browsing: the choice only lasts for this visit.
  }
  notify()
  if (!enabled) {
    cancelIdle(idle)
    dropPending()
    // Silent, but still running: turning the sound back on is then immediate.
    if (context) connectOutput()
    return
  }
  unlock()
  playChord()
  prepare()
}

const isToggle = (event) => Boolean(event.target.closest?.('[data-sound-toggle]'))

// Starts listening for gestures. Returns the cleanup.
export function startSound() {
  // Capture phase: runs before the string under the pointer asks for its note.
  const onGestureStart = (event) => {
    gestured = true
    if (!enabled || isToggle(event) || event.repeat) return
    inGesture = true
    if (isRunning()) return
    dropPending()
    unlock()
  }

  // Bubble phase: the string has had its turn.
  const onGestureEnd = (event) => {
    if (!inGesture) return
    if (!greeted && pending.length === 0) {
      // Lines that only answer to a click carry their note in the page.
      const line = event.type === 'pointerdown' && event.target.closest?.('[data-note]')
      if (line) {
        const position = Number(line.dataset.note)
        play(position, 0.4)
        answered = { step: stepOf(position), at: performance.now() }
      } else {
        playChord()
      }
    }
    if (event.type === 'pointerdown') attempted = true
    inGesture = false
  }

  // Safari on iPhone and touch screens in general only unlock when the finger
  // lifts: the note scheduled on pointerdown then starts.
  const onFallback = (event) => {
    gestured = true
    if (!enabled || isToggle(event) || isRunning()) return
    unlock()
    // A screen reader can click without any pointerdown or keydown before.
    if (event.type === 'click' && !greeted && pending.length === 0) playChord()
  }

  const onVisibility = () => {
    if (!context) return
    if (document.hidden) {
      dropPending()
      context.suspend()
    } else if (enabled && greeted) {
      context.resume().catch(() => {})
    }
  }

  const starts = ['pointerdown', 'keydown']
  const fallbacks = ['touchend', 'click']
  for (const type of starts) {
    window.addEventListener(type, onGestureStart, { capture: true })
    window.addEventListener(type, onGestureEnd)
  }
  for (const type of fallbacks) window.addEventListener(type, onFallback, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  prepare()

  return () => {
    cancelIdle(idle)
    for (const type of starts) {
      window.removeEventListener(type, onGestureStart, { capture: true })
      window.removeEventListener(type, onGestureEnd)
    }
    for (const type of fallbacks) window.removeEventListener(type, onFallback)
    document.removeEventListener('visibilitychange', onVisibility)
    dropPending()
    context?.suspend()
  }
}
