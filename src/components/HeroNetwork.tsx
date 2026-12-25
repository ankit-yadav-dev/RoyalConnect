'use client'

import { useEffect, useRef } from 'react'
import { useSite } from '../context'
import { startNetwork } from './network'

export default function HeroNetwork() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { language } = useSite()
  useEffect(() => {
    if (canvas.current) return startNetwork(canvas.current, language)
  }, [language])
  return <canvas className="hero-network" ref={canvas} aria-hidden="true" />
}
