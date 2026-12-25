'use client'

import { ArrowRight, AudioLines, Download } from 'lucide-react'
import RoomPreview from '../components/RoomPreview'
import HeroNetwork from '../components/HeroNetwork'
import { useSite } from '../context'

export default function Hero() {
  const { t } = useSite()
  return (
    <section className="hero" aria-labelledby="headline">
      <HeroNetwork />
      <div className="shell hero-layout">
        <div className="relative z-1">
          <p className="flex items-center justify-center gap-3 text-xs font-semibold tracking-[0.18em] text-gold uppercase min-[50rem]:justify-start">
            <AudioLines size={22} /> {t('Live social entertainment','Entretenimiento en vivo')}
          </p>
          <h1 id="headline" className="headline">
            {t('Connect.','Conecta.')}<br />{t('Entertain.','Entretén.')}<br /><em>{t('Shine.','Brilla.')}</em>
          </h1>
          <p className="hero-description mx-auto max-w-[26em] text-lg text-[#e1dcf4] min-[50rem]:mx-0 xl:text-xl">
            {t('Discover live rooms, meet inspiring creators, and share unforgettable moments with a global community.', 'Descubre salas en vivo, conoce a creadores inspiradores y comparte momentos inolvidables con una comunidad global.')}
          </p>
          <div className="hero-actions flex flex-wrap items-center justify-center gap-4 min-[50rem]:justify-start">
            <a href="#live-rooms" className="action bg-linear-to-r from-[#6532da] to-[#8135da] shadow-[0_8px_34px_#7534ff55] hover:brightness-115">
              {t('Explore Live Rooms','Explorar salas')} <ArrowRight size={19} />
            </a>
            <a href="#download-app" className="action border border-gold/45 bg-midnight/60 text-gold hover:bg-gold/10">
              <Download size={19} /> {t('Download App','Descargar app')}
            </a>
          </div>
        </div>
        <RoomPreview />
      </div>
    </section>
  )
}
