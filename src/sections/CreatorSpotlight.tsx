'use client'

import {
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { ArrowRight, Crown } from 'lucide-react'
import { creators } from '../data/catalog'
import { useSite } from '../context'
import BackgroundEffects from '../components/BackgroundEffects'
import { CreatorIdentity, FollowButton } from '../components/CreatorProfile'
import useCardTilt from '../hooks/useCardTilt'
import useCountUp from '../hooks/useCountUp'
import useSectionMotion from '../hooks/useSectionMotion'
import '../components/creator-profile.css'
import './creator-spotlight.css'

const HOST_COLORS = ['#9561ff', '#ed9a48', '#34b6e1', '#ef61a8'] as const
const HOST_BEAM_ANGLES = [-22, -8, 8, 22] as const

export default function CreatorSpotlight() {
  const { t, show } = useSite()
  const sectionRef = useRef<HTMLElement>(null)
  const [activeHost, setActiveHost] = useState<number | null>(null)
  const motion = useSectionMotion(sectionRef, 0.14)
  const countProgress = useCountUp(motion.active, 1500, motion.reduced)
  const cardTilt = useCardTilt<HTMLElement>(8, 9, true)

  const beamColor = activeHost !== null ? HOST_COLORS[activeHost] : '#f5ce79'
  const beamAngle = activeHost !== null ? HOST_BEAM_ANGLES[activeHost] : 0

  return (
    <section
      ref={sectionRef}
      id="creator-spotlight"
      className={`creators spotlight-section relative overflow-hidden${motion.entered ? ' is-entered' : ''}`}
      data-running={motion.active}
      style={
        {
          '--beam-color': beamColor,
          '--beam-angle': `${beamAngle}deg`,
        } as CSSProperties
      }
      aria-labelledby="creator-title"
    >
      <BackgroundEffects
        primaryColor="#9561ff"
        secondaryColor="#34b6e1"
        particleColor="#f5ce79"
        particleType="dust"
        density={5}
        speed={20}
        active={motion.active}
        lowEnd={motion.lowEnd}
      />
      <div className="cs-bg" aria-hidden="true">
        <div className="cs-beam cs-beam-main" />
        <div className="cs-beam cs-beam-left" />
        <div className="cs-beam cs-beam-right" />
        <div className="cs-floor-glow" />
      </div>

      <div className="shell band relative z-1">
        <p className="cs-eyebrow eyebrow flex items-center justify-center gap-2">
          <Crown size={18} /> {t('Creator spotlight', 'Creadores destacados')}
        </p>
        <h2 id="creator-title" className="cs-heading">
          {t('Meet the', 'Conoce al')} <em>{t('talent', 'talento')}</em>
        </h2>
        <div className="room-grid creator-grid">
          {creators.map(({ name }, host) => (
            <article
              className="creator-card cs-card"
              key={name}
              data-host={host}
              style={{ '--card-delay': `${host * 90}ms` } as CSSProperties}
              onPointerMove={cardTilt.onPointerMove}
              onPointerEnter={() => setActiveHost(host)}
              onPointerLeave={e => {
                cardTilt.onPointerLeave(e)
                setActiveHost(null)
              }}
              onFocus={() => setActiveHost(host)}
              onBlur={e => {
                if (!e.currentTarget.contains(e.relatedTarget)) setActiveHost(null)
              }}
            >
              <span className="cs-spotlight" aria-hidden="true" />
              <span className="cs-border-glow" aria-hidden="true" />
              <button
                className="creator-open"
                aria-haspopup="dialog"
                onClick={() => show({ type: 'profile', data: host })}
              >
                <CreatorIdentity host={host} countProgress={countProgress} />
                <span className="profile-link">
                  {t('View profile', 'Ver perfil')} <ArrowRight size={16} />
                </span>
              </button>
              <FollowButton host={host} compact />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
