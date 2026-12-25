'use client'

import type { Feature, RoomMode } from '../types'
import { useRef } from 'react'
import { Sparkles, Phone, Mic, Video } from 'lucide-react'
import FeatureArt from '../components/FeatureArt'
import BackgroundEffects from '../components/BackgroundEffects'
import { useSite } from '../context'
import useCardTilt from '../hooks/useCardTilt'
import useSectionMotion from '../hooks/useSectionMotion'
import './features.css'

export default function Features() {
  const { t } = useSite()
  const sectionRef = useRef<HTMLElement>(null)
  const motion = useSectionMotion(sectionRef)
  const cardTilt = useCardTilt<HTMLAnchorElement>(9, 10, true)

  const features: Feature[] = [
    ['mic', t('Live Rooms','Salas en vivo'), t('Request a song and chat with the creator between tracks.', 'Pide una canción y charla con el artista entre temas.'), 'live-rooms'],
    ['gift', t('Virtual Gifting','Regalos virtuales'), t('Send a crown when the chorus hits and see your gift light up the room.', 'Envía una corona en el estribillo e ilumina la sala.'), 'virtual-gifting'],
    ['battle', t('PK Battles','Batallas PK'), t('Cheer for your favorite room in a race against the clock.', 'Anima a tu sala favorita en una carrera contrarreloj.'), 'pk-battle'],
  ]
  const modes: RoomMode[] = [
    [Mic, t('Voice rooms','Salas de voz'), t('Join a group conversation off camera.', 'Habla en grupo sin cámara.')],
    [Video, t('Video rooms','Salas de video'), t('Watch a creator perform with the crowd.', 'Disfruta de un espectáculo en grupo.')],
    [Phone, t('One-to-one calls','Llamadas individuales'), t('A private call by mutual invitation.', 'Una llamada privada por invitación mutua.')],
  ]

  return (
    <section
      ref={sectionRef}
      id="features"
      aria-labelledby="features-title"
      className={`features relative overflow-x-clip py-16 text-center lg:py-24${motion.entered ? ' is-entered' : ''}`}
      data-active={motion.active}
    >
      <BackgroundEffects
        primaryColor="#8243f5"
        secondaryColor="#3d6dff"
        particleColor="#fff2cf"
        particleType="star"
        density={6}
        speed={19}
        active={motion.active}
        lowEnd={motion.lowEnd}
      />

      <div className="shell relative z-1">
        <p className="features-eyebrow flex items-center justify-center gap-2 text-xs font-semibold tracking-[.2em] text-gold uppercase">
          <Sparkles size={17} aria-hidden="true" /> {t('Features','Funciones')}
        </p>
        <h2 id="features-title" className="features-heading mt-4 mb-10 text-[clamp(2.25rem,4.5vw,4rem)] leading-[1.08] font-bold tracking-[-.045em]">
          {t('More ways to','Más formas de')}{' '}
          <em className="features-connect font-[Georgia,serif] text-gold">{t('connect.','conectar.')}</em>
        </h2>
        <div className="grid gap-5 md:grid-cols-3 xl:gap-7">
          {features.map(([art,title,copy,id], idx) => (
            <a
              key={art}
              href={'#'+id}
              className={'feature-card '+art}
              style={{ '--card-delay': `${idx * 110}ms` } as React.CSSProperties}
              onPointerMove={cardTilt.onPointerMove}
              onPointerLeave={cardTilt.onPointerLeave}
            >
              <span className="feature-spotlight" aria-hidden="true" />
              <span className="feature-border-glow" aria-hidden="true" />
              <FeatureArt type={art} />
              <h3 className="text-2xl font-semibold tracking-tight xl:text-[1.75rem]">{title}</h3>
              <p className="mx-auto mt-3 max-w-[32ch] leading-relaxed text-[#d0cce4]">{copy}</p>
            </a>
          ))}
        </div>
        <div className="features-modes grid gap-6 md:grid-cols-3 mt-10 text-left">
          {modes.map(([Icon,title,copy]) => <div key={title} className="flex gap-4 sm:px-4">
            <Icon className="text-gold shrink-0" />
            <div><h3 className="font-semibold text-lg">{title}</h3><p className="text-lavender">{copy}</p></div>
          </div>)}
        </div>
      </div>
    </section>
  )
}
