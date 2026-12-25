'use client'

import type { Language, Modal, SiteContext } from '../types'
import { useEffect, useRef, useState } from 'react'
import { Site } from '../context'
import { hi } from '../data/hi'
import useReveals from '../useReveals'
import Navbar from './Navbar'
import Footer from './Footer'
import Preview from './Preview'
import Hero from '../sections/Hero'
import Stats from '../sections/Stats'
import Features from '../sections/Features'
import LiveRooms from '../sections/LiveRooms'
import CreatorSpotlight from '../sections/CreatorSpotlight'
import PKBattle from '../sections/PKBattle'
import VirtualGifting from '../sections/VirtualGifting'
import Community from '../sections/Community'
import SafetySection from '../sections/SafetySection'
import DownloadApp from '../sections/DownloadApp'

const LANGUAGE_KEY = 'indigo-language'

export default function HomeClient() {
  useReveals()
  const [language, setLanguage] = useState<Language>('en')
  const [modal, setModal] = useState<Modal | null>(null)
  const [guest, setGuest] = useState(false)
  const [following, setFollowing] = useState<number[]>([])
  const hydratedRef = useRef(false)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANGUAGE_KEY)
      if (saved === 'es' || saved === 'hi') {
        setLanguage(saved)
      }
    } catch {
      // Ignore storage access errors in restricted browsing contexts.
    }
    hydratedRef.current = true
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    if (!hydratedRef.current) return
    try {
      window.localStorage.setItem(LANGUAGE_KEY, language)
    } catch {
      // Ignore storage access errors in restricted browsing contexts.
    }
  }, [language])

  const t: SiteContext['t'] = (en, es) => {
    if (language === 'es') return es
    if (language === 'hi') return hi[en] ?? en
    return en
  }

  return (
    <Site.Provider value={{ language, setLanguage, t, show: setModal, guest, setGuest, following, setFollowing }}>
      <div id="home">
        <a className="skip" href="#main">{t('Skip to content', 'Saltar al contenido')}</a>
        <Navbar />
        <main id="main">
          <Hero />
          <Stats />
          <Features />
          <LiveRooms active={!modal} />
          <CreatorSpotlight />
          <PKBattle active={!modal} />
          <VirtualGifting />
          <Community />
          <SafetySection />
          <DownloadApp />
        </main>
        <Footer />
        {modal && <Preview {...modal} close={() => setModal(null)} />}
      </div>
    </Site.Provider>
  )
}
