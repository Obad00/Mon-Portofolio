import { useEffect, useSyncExternalStore } from 'react'
import { isEnabled, startSound, subscribe, toggle } from '../strings/sound.js'

export default function SoundButton() {
  const enabled = useSyncExternalStore(subscribe, isEnabled)
  useEffect(() => startSound(), [])

  return (
    <button className="sound" type="button" aria-pressed={enabled} onClick={toggle} data-sound-toggle>
      <i aria-hidden="true" />
      Son
    </button>
  )
}
