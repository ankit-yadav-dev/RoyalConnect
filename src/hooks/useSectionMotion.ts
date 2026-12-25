'use client'

import { useEffect, useState, type RefObject } from 'react'

type SectionMotion = {
  inView: boolean
  pageVisible: boolean
  active: boolean
  entered: boolean
  reduced: boolean
  lowEnd: boolean
}

function isLowEndDevice() {
  if (typeof navigator === 'undefined') return false
  const cores = navigator.hardwareConcurrency
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  return (typeof cores === 'number' && cores <= 4) || (typeof memory === 'number' && memory <= 4)
}

export default function useSectionMotion(
  element: RefObject<HTMLElement | null>,
  threshold = 0.12,
): SectionMotion {
  const [inView, setInView] = useState(false)
  const [pageVisible, setPageVisible] = useState(true)
  const [reduced, setReduced] = useState(false)
  const [entered, setEntered] = useState(true)
  const [lowEnd, setLowEnd] = useState(false)

  useEffect(() => {
    const target = element.current
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncInitial = () => {
      setReduced(motionPreference.matches)
      setPageVisible(!document.hidden)
      setLowEnd(isLowEndDevice())
      if (motionPreference.matches || !window.IntersectionObserver) {
        setEntered(true)
        setInView(true)
      }
    }
    const updateMotion = () => {
      setReduced(motionPreference.matches)
      if (motionPreference.matches) setEntered(true)
    }
    const updatePageVisibility = () => setPageVisible(!document.hidden)

    syncInitial()
    motionPreference.addEventListener('change', updateMotion)
    document.addEventListener('visibilitychange', updatePageVisibility)

    if (!target || !window.IntersectionObserver) {
      return () => {
        motionPreference.removeEventListener('change', updateMotion)
        document.removeEventListener('visibilitychange', updatePageVisibility)
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting)
      if (entry.isIntersecting) setEntered(true)
    }, { threshold })
    observer.observe(target)

    return () => {
      observer.disconnect()
      motionPreference.removeEventListener('change', updateMotion)
      document.removeEventListener('visibilitychange', updatePageVisibility)
    }
  }, [element, threshold])

  return { inView, pageVisible, active: inView && pageVisible && !reduced, entered, reduced, lowEnd }
}
