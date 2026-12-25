'use client'

import { useCallback, type PointerEvent as ReactPointerEvent } from 'react'

export default function useCardTilt<T extends HTMLElement>(
  tiltX: number,
  tiltY: number,
  cursorGlow = false,
) {
  const onPointerMove = useCallback((event: ReactPointerEvent<T>) => {
    if (event.pointerType !== 'mouse') return
    const card = event.currentTarget
    const rect = card.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    card.style.setProperty('--rx', `${((0.5 - py) * tiltX).toFixed(2)}deg`)
    card.style.setProperty('--ry', `${((px - 0.5) * tiltY).toFixed(2)}deg`)
    if (cursorGlow) {
      card.style.setProperty('--mx', `${px * 100}%`)
      card.style.setProperty('--my', `${py * 100}%`)
    }
  }, [cursorGlow, tiltX, tiltY])

  const onPointerLeave = useCallback((event: ReactPointerEvent<T>) => {
    event.currentTarget.style.setProperty('--rx', '0deg')
    event.currentTarget.style.setProperty('--ry', '0deg')
  }, [])

  return { onPointerMove, onPointerLeave }
}
