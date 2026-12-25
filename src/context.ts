'use client'

import type { SiteContext } from './types'
import { createContext, useContext } from 'react'

export const Site = createContext<SiteContext | null>(null)
export function useSite() {
  const site = useContext(Site)
  if (!site) throw new Error('useSite requires a Site provider')
  return site
}
