'use client'

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { Eye, Video, Mic, ArrowUpRight, Heart } from 'lucide-react'
import { rooms, creators } from '../data/catalog'
import { viewerCount } from '../data/roomActivity'
import { useSite } from '../context'
import Portrait from '../components/Portrait'
import BackgroundEffects from '../components/BackgroundEffects'
import useStream from '../components/useStream'
import useCardTilt from '../hooks/useCardTilt'
import useCountUp from '../hooks/useCountUp'
import useSectionMotion from '../hooks/useSectionMotion'
import '../components/live-session.css'
import './live-rooms.css'

const ROOM_COLORS = ['#a25bff', '#f5c15d', '#32d3c4', '#ff65ab'] as const

export default function LiveRooms({ active }: { active: boolean }) {
  const { t, show, language } = useSite()
  const [filter, setFilter] = useState(0)
  const [hoveredColor, setHoveredColor] = useState<string | null>(null)
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number } | null>(null)

  const sectionRef = useRef<HTMLElement>(null)
  const motion = useSectionMotion(sectionRef, 0.15)
  const countProgress = useCountUp(motion.active, 1400, motion.reduced)
  const cardTilt = useCardTilt<HTMLButtonElement>(7, 8)
  const grid = useRef<HTMLDivElement>(null)
  const chipsRef = useRef<HTMLDivElement>(null)
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])

  const { step, playing } = useStream(grid, null, active)
  const visible = rooms.filter(room => !filter || room.video === (filter === 1))
  const filterLabels = [t('All', 'Todas'), t('Video', 'Video'), t('Voice', 'Voz')]

  // Update sliding pill position on filter change, language change, or resize.
  useEffect(() => {
    function syncPill() {
      const btn = buttonRefs.current[filter]
      const container = chipsRef.current
      if (!btn || !container) return
      setPillStyle({ left: btn.offsetLeft, width: btn.offsetWidth })
    }
    syncPill()
    window.addEventListener('resize', syncPill)
    return () => window.removeEventListener('resize', syncPill)
  }, [filter, language])

  const running = playing && motion.active && active

  function formatViewers(room: (typeof rooms)[number]) {
    if (countProgress >= 1) return viewerCount(room, step, language)
    return Math.round(room.viewers * countProgress).toLocaleString(language)
  }

  return (
    <section
      ref={sectionRef}
      id="live-rooms"
      className={`live-rooms-section${motion.entered ? ' is-entered' : ''}`}
      data-running={running}
      style={
        (hoveredColor ? { '--hover-glow': hoveredColor } : undefined) as CSSProperties | undefined
      }
    >
      <BackgroundEffects
        primaryColor={hoveredColor ?? '#8048ff'}
        secondaryColor="#3d6dff"
        particleColor="#f5ce79"
        particleType="heart"
        density={5}
        speed={22}
        active={running}
        lowEnd={motion.lowEnd}
      />
      <div className="lr-bg" aria-hidden="true">
        <div className="lr-rings">
          <i />
          <i />
          <i />
        </div>
      </div>

      <div className="shell band relative z-1">
        <div className="section-row">
          <div className="lr-heading">
            <p className="eyebrow">{t('Discover · Sample rooms', 'Descubre · Salas de muestra')}</p>
            <h2>
              {t('Live', 'Salas')} <em>{t('rooms', 'en vivo')}</em>
            </h2>
          </div>
          <div className="chips lr-chips" ref={chipsRef}>
            {pillStyle && (
              <span
                className="lr-filter-indicator"
                aria-hidden="true"
                style={{ transform: `translateX(${pillStyle.left}px)`, width: `${pillStyle.width}px` }}
              />
            )}
            {filterLabels.map((label, i) => (
              <button
                key={i}
                ref={el => {
                  buttonRefs.current[i] = el
                }}
                aria-pressed={filter === i}
                onClick={() => setFilter(i)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="room-grid lr-grid" ref={grid} data-running={running}>
          {visible.map((room, idx) => {
            const roomColor = ROOM_COLORS[room.host] ?? ROOM_COLORS[0]
            return (
              <button
                className="room lr-card"
                key={`${filter}-${room.host}`}
                onClick={() => show({ type: 'room', data: room })}
                aria-haspopup="dialog"
                aria-label={room.name + ' · ' + creators[room.host].name}
                onPointerMove={cardTilt.onPointerMove}
                onPointerLeave={e => {
                  cardTilt.onPointerLeave(e)
                  setHoveredColor(null)
                }}
                onPointerEnter={() => setHoveredColor(roomColor)}
                onFocus={() => setHoveredColor(roomColor)}
                onBlur={() => setHoveredColor(null)}
                style={
                  {
                    '--delay': `${-room.host * 1.4}s`,
                    '--room-delay': `${idx * 90}ms`,
                    '--room-color': roomColor,
                  } as CSSProperties
                }
              >
                <Portrait host={room.host} />
                <span className="room-tags">
                  <span className="lr-type-badge">
                    <i className="lr-live-dot" aria-hidden="true" />
                    {room.video ? <Video /> : <Mic />}
                    {room.video ? 'Video' : t('Voice', 'Voz')}
                  </span>
                  <span>
                    <Eye /> {formatViewers(room)}
                  </span>
                </span>
                <span className="lr-heart-burst" aria-hidden="true">
                  <Heart className="card-heart" fill="currentColor" />
                  <Heart className="lr-mini-heart h1" size={11} fill="currentColor" />
                  <Heart className="lr-mini-heart h2" size={10} fill="currentColor" />
                </span>
                <span className="room-label">
                  <span className="sound-bars" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                  <strong>{room.name}</strong>
                  {creators[room.host].name}
                </span>
                <ArrowUpRight className="room-arrow" />
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
