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
  const [inView, setInView] = useState(
    () => typeof window === 'undefined' || !window.IntersectionObserver,
  )
  const [pageVisible, setPageVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  )
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [entered, setEntered] = useState(
    () => typeof window === 'undefined' || !window.IntersectionObserver ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [lowEnd] = useState(isLowEndDevice)

  useEffect(() => {
    const target = element.current
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotion = () => {
      setReduced(motionPreference.matches)
      if (motionPreference.matches) setEntered(true)
    }
    const updatePageVisibility = () => setPageVisible(!document.hidden)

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
