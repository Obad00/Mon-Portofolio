import { useEffect, useEffectEvent, useRef } from 'react'
import { createName } from '../strings/name.js'

export default function NameStrings({ count, onActive, onOpen }) {
  const ref = useRef(null)
  const handleActive = useEffectEvent(onActive)
  const handleOpen = useEffectEvent(onOpen)

  useEffect(
    () =>
      createName(ref.current, {
        count,
        onActive: (index) => handleActive(index),
        onOpen: (index) => handleOpen(index),
      }),
    [count],
  )

  return <canvas className="name" ref={ref} aria-hidden="true" />
}
