import type { Language, Modal, SiteContext } from '../types'
import { useState, useEffect } from 'react'
import { Site } from '../context'
import { hi } from '../data/hi'
import useReveals from '../useReveals'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import Preview from '../components/Preview'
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

function readSavedLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_KEY)
    if (saved === 'es' || saved === 'hi' || saved === 'en') return saved
  } catch {
    // Ignore storage access errors in restricted browsing contexts.
  }
  return 'en'
}

export default function Home() {
  useReveals()
  const [language, setLanguage] = useState<Language>(readSavedLanguage)
  const [modal, setModal] = useState<Modal | null>(null)
  const [guest, setGuest] = useState(false)
  const [following, setFollowing] = useState<number[]>([])
  const t: SiteContext['t'] = (en, es) => {
    if (language === 'es') return es
    if (language === 'hi') return hi[en] ?? en
    return en
  }
  useEffect(() => {
    document.documentElement.lang = language
    try {
      window.localStorage.setItem(LANGUAGE_KEY, language)
    } catch {
      // Ignore storage access errors in restricted browsing contexts.
    }
  }, [language])

  return (
    <Site.Provider value={{ language, setLanguage, t, show: setModal, guest, setGuest, following, setFollowing }}>
      <div id="home">
        <a className="skip" href="#main">{t('Skip to content','Saltar al contenido')}</a>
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
