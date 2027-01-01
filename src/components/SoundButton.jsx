import { useEffect, useRef, useSyncExternalStore } from 'react'
import { getStatus, startSound, subscribe, toggle } from '../strings/sound.js'

// What a press will do, for screen readers.
const LABELS = { waiting: 'Activer le son', on: 'Couper le son', off: 'Remettre le son' }

export default function SoundButton({ inviting }) {
  const status = useSyncExternalStore(subscribe, getStatus)
  const pressed = useRef(false)
  useEffect(() => startSound(), [])

  // A mouse answers on press. Touch and keyboard wait for the click: browsers
  // do not unlock the sound before.
  function onPointerDown(event) {
    pressed.current = event.pointerType === 'mouse' && event.button === 0
    if (pressed.current) toggle()
  }
  function onClick(event) {
    const done = pressed.current && event.detail > 0
    pressed.current = false
    if (!done) toggle()
  }

  return (
    <button
      className={`sound ${status}${inviting ? ' inviting' : ''}`}
      type="button"
      aria-label={LABELS[status]}
      onPointerDown={onPointerDown}
      onClick={onClick}
      data-sound-toggle
    >
      <i aria-hidden="true" />
      {status === 'waiting' ? (
        <>
          <span className="long">Activer le son</span>
          <span className="short">Son</span>
        </>
      ) : (
        'Son'
      )}
    </button>
  )
}
