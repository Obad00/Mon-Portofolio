import { useEffect, useState, useSyncExternalStore } from 'react'
import { getStatus, subscribe } from '../strings/sound.js'

const DELAY = 5000

// True once the sound has been waiting for a first gesture for 5 seconds, with
// the hero on screen. Ends for good as soon as the sound works or is turned off.
export function useInvitation(heroId) {
  const status = useSyncExternalStore(subscribe, getStatus)
  const [phase, setPhase] = useState('idle')
  if (status !== 'waiting' && phase !== 'over') setPhase('over')

  useEffect(() => {
    if (phase !== 'idle') return
    let timer = 0
    let onScreen = false

    // Hiding the tab or leaving the hero starts the delay again.
    const restart = () => {
      window.clearTimeout(timer)
      if (onScreen && !document.hidden) timer = window.setTimeout(() => setPhase('shown'), DELAY)
    }
    const sight = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting
        restart()
      },
      { threshold: 0.3 },
    )
    sight.observe(document.getElementById(heroId))
    document.addEventListener('visibilitychange', restart)
    return () => {
      window.clearTimeout(timer)
      sight.disconnect()
      document.removeEventListener('visibilitychange', restart)
    }
  }, [phase, heroId])

  return phase === 'shown'
}
