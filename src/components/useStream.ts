'use client'

import type { RefObject } from 'react'
import { useEffect, useState } from 'react'
import useSectionMotion from '../hooks/useSectionMotion'

export default function useStream(stage: RefObject<HTMLElement | null>, onTick?: (() => void) | null, enabled = true) {
  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(false)
  const motion = useSectionMotion(stage)

  const playing = enabled && motion.active && !paused
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => {
      setStep(value => value + 1)
      onTick?.()
    }, 2600)
    return () => clearInterval(timer)
  }, [playing, onTick])

  return { step, paused, playing, reduced: motion.reduced, toggle: () => setPaused(value => !value) }
}
