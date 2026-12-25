'use client'

import { useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Heart, Mic, UserCheck, UserPlus, Users, Video, X } from 'lucide-react'
import { creators, rooms } from '../data/catalog'
import { useSite } from '../context'
import Portrait from './Portrait'

interface CreatorProps { host: number }

export function CreatorIdentity({ host, countProgress = 1 }: CreatorProps & { countProgress?: number }) {
  const { t, language, following } = useSite()
  const person = creators[host]
  const live = rooms.some(room => room.host === host)
  const target = person.fans + Number(following.includes(host))
  const count = countProgress >= 1 ? target : Math.round(target * countProgress)
  return <>
    <span className="creator-frame">
      {live && <span className="creator-ripples" aria-hidden="true"><i /><i /></span>}
      <Portrait host={host} />
      {live && <span className="creator-status">{t('Live', 'En vivo')}</span>}
    </span>
    <span className="creator-name">{person.name}</span>
    <span className="creator-meta">{person.genre} · {person.city}</span>
    <span className="creator-count"><Users size={16} />
      <b>{count.toLocaleString(language)}</b> {t('followers', 'seguidores')}
    </span>
  </>
}

export function FollowButton({ host, compact = false }: CreatorProps & { compact?: boolean }) {
  const { t, following, setFollowing } = useSite()
  const followed = following.includes(host)
  const [burst, setBurst] = useState(0)
  const action = followed ? t('Unfollow', 'Dejar de seguir a') : t('Follow', 'Seguir a')
  const label = action + ' ' + creators[host].name
  function toggleFollow() {
    if (!followed) setBurst(n => n + 1)
    setFollowing(current => current.includes(host)
      ? current.filter(id => id !== host)
      : [...current, host])
  }

  return <button className={compact ? 'quick-follow' : 'gold-btn profile-follow'}
    onClick={toggleFollow} aria-label={label} title={label} aria-pressed={followed}>
    <span className="follow-icon-wrap" aria-hidden="true">
      {followed ? <UserCheck size={19} className="follow-icon-in" /> : <UserPlus size={19} className="follow-icon-in" />}
    </span>
    {!compact && (followed ? t('Following', 'Siguiendo') : t('Follow', 'Seguir'))}
    {followed && burst > 0 && (
      <span key={burst} className="follow-hearts" aria-hidden="true">
        <Heart size={10} fill="currentColor" />
        <Heart size={8} fill="currentColor" />
        <Heart size={9} fill="currentColor" />
      </span>
    )}
  </button>
}

export default function CreatorProfile({ host, close }: CreatorProps & { close: () => void }) {
  const { t, show } = useSite()
  const person = creators[host]
  const room = rooms.find(item => item.host === host)
  function browse(direction: -1 | 1) {
    show({ type: 'profile', data: (host + direction + creators.length) % creators.length })
  }

  return <div className="creator-detail" data-host={host}>
    <button className="dismiss" aria-label={t('Close','Cerrar')} onClick={close}><X /></button>
    <p className="eyebrow">{t('Creator preview','Perfil de muestra')}</p>
    <h2 className="sr-only" id="modal-title" aria-live="polite">{person.name}</h2>
    <div className="creator-browse">
      <button aria-label={t('Previous creator','Creador anterior')} onClick={() => browse(-1)}><ChevronLeft /></button>
      <button aria-label={t('Next creator','Siguiente creador')} onClick={() => browse(1)}><ChevronRight /></button>
    </div>
    <div className="creator-summary" key={person.name}>
      <CreatorIdentity host={host} />
      <p>{t(...person.bio)}</p>
    </div>
    <FollowButton host={host} />
    {room && <button className="creator-room" onClick={() => show({ type: 'room', data: room })}>
      {room.video ? <Video /> : <Mic />}
      <span><small>{t('Preview room','Ver sala')}</small><strong>{room.name}</strong></span>
      <ArrowUpRight />
    </button>}
  </div>
}
