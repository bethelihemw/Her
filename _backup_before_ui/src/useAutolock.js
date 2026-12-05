import { useEffect, useRef } from 'react'

// Calls onLock after `ms` with no taps or typing,
// or if she was away in another app for longer than `ms`.
export default function useAutoLock(onLock, ms, active) {
  const timer = useRef()
  const hiddenAt = useRef(null)

  useEffect(() => {
    if (!active) return

    const reset = () => {
      clearTimeout(timer.current)
      timer.current = setTimeout(onLock, ms)
    }

    const onVisibility = () => {
      if (document.hidden) {
        hiddenAt.current = Date.now()
      } else if (hiddenAt.current && Date.now() - hiddenAt.current > ms) {
        onLock()
      } else {
        reset()
      }
    }

    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart']
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }))
    document.addEventListener('visibilitychange', onVisibility)
    reset()

    return () => {
      clearTimeout(timer.current)
      events.forEach((e) => window.removeEventListener(e, reset))
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [active, ms, onLock])
}