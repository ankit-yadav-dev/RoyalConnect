'use client'

import { useEffect, useRef, useState } from 'react'

export default function useCountUp(active: boolean, durationMs: number, reduced: boolean) {
  const [progress, setProgress] = useState(reduced ? 1 : 0)
  const elapsedRef = useRef(0)
  const completedRef = useRef(reduced)

  useEffect(() => {
    if (reduced) {
      completedRef.current = true
      return
    }
    if (!active || completedRef.current) return

    let frame = 0
    let previous = 0
    let lastUpdate = 0
    const tick = (now: number) => {
      if (!previous) previous = now
      elapsedRef.current += now - previous
      previous = now
      const linear = Math.min(elapsedRef.current / durationMs, 1)
      if (now - lastUpdate >= 33 || linear >= 1) {
        setProgress(1 - Math.pow(1 - linear, 3))
        lastUpdate = now
      }
      if (linear < 1) frame = window.requestAnimationFrame(tick)
      else completedRef.current = true
    }

    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [active, durationMs, reduced])

  return reduced ? 1 : progress
}
