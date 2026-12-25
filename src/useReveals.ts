'use client'

import { useEffect } from 'react'

// Content stays visible by default, including when motion or observation is unavailable.
export default function useReveals() {
  useEffect(() => {
    if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('revealed')
        observer.unobserve(entry.target)
      }
    })
    document.querySelectorAll([
      '#stats .stat', '#features h2', '.feature-card', '.section-row',
      '.room-grid > button', '.creator-card', '.creators h2', '.split > div', '.download', '.footer-grid',
    ].join(',')).forEach(item => observer.observe(item))
    return () => observer.disconnect()
  }, [])
}
