'use client'

import type { FormEvent } from 'react'
import type { LiveRoom, ChatMessage, ChatEntry, Gift as VirtualGift } from '../types'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Eye, Gift, Heart, Mic, Pause, Play, Send, Video, X } from 'lucide-react'
import { useSite } from '../context'
import { creators, gifts } from '../data/catalog'
import { sampleMessage, viewerCount } from '../data/roomActivity'
import Portrait from './Portrait'
import useStream from './useStream'

function Hearts({ burst }: { burst: number }) {
  return <div className="live-hearts" aria-hidden="true">
    {[0, 1, 2, 3].map(i => <Heart key={i} fill="currentColor" />)}
    {burst > 0 && <span key={burst}><Heart fill="currentColor" /><Heart fill="currentColor" /></span>}
  </div>
}

export default function LiveSession({ room, close }: { room: LiveRoom; close: () => void }) {
  const { t, language, show } = useSite()
  const host = creators[room.host]
  const panel = useRef<HTMLDivElement>(null)
  const log = useRef<HTMLOListElement>(null)
  const picker = useRef<HTMLButtonElement>(null)
  const autoScroll = useRef(true)
  const next = useRef(5)
  const sequence = useRef(5)
  const [messages, setMessages] = useState<ChatEntry[]>(() => Array.from({ length: 5 }, (_, i) => ({ ...sampleMessage(room.host, i), id: i })))
  const [draft, setDraft] = useState('')
  const [choosing, setChoosing] = useState(false)
  const [hearts, setHearts] = useState(0)
  const [banner, setBanner] = useState<Extract<ChatEntry, { gift: VirtualGift }> | null>(null)

  const append = useCallback((message: ChatMessage) => {
    const entry = { ...message, id: sequence.current++ }
    setMessages(history => [...history.slice(-39), entry])
    if (entry.gift) setBanner(entry)
  }, [])
  const tick = useCallback(() => {
    append(sampleMessage(room.host, next.current++))
  }, [append, room.host])
  const { step, playing, paused, reduced, toggle } = useStream(panel, tick)

  useEffect(() => {
    if (autoScroll.current && log.current) log.current.scrollTop = log.current.scrollHeight
  }, [messages])

  useEffect(() => {
    const list = log.current
    if (!list) return
    const observer = new ResizeObserver(() => {
      if (autoScroll.current) list.scrollTop = list.scrollHeight
    })
    observer.observe(list)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!banner) return
    const timer = setTimeout(() => setBanner(null), 2700)
    return () => clearTimeout(timer)
  }, [banner])

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft.trim()) return
    autoScroll.current = true
    append({ name: t('You','Tú'), text: [draft.trim(),draft.trim()], local: true })
    setDraft('')
    setChoosing(false)
  }

  function give(gift: VirtualGift) {
    autoScroll.current = true
    append({ name: t('You','Tú'), gift, local: true })
    setChoosing(false)
    picker.current?.focus()
  }

  const pauseLabel = paused ? t('Resume preview','Reanudar') : t('Pause preview','Pausar')
  return <div className="live-session" ref={panel} data-running={playing}>
    <section className={'broadcast ' + (room.video ? 'on-camera' : 'on-air')}>
      <div className="session-controls">
        <button className="exit-room" aria-label={t('Close','Cerrar')} onClick={close}><X /></button>
        <span>{room.video ? <Video /> : <Mic />}{t('Demo','Demo')}</span>
        <span><Eye /> {viewerCount(room, step, language)}</span>
        {!reduced && <button aria-label={pauseLabel} title={pauseLabel} onClick={toggle}>
          {paused ? <Play /> : <Pause />}
        </button>}
      </div>
      <Portrait host={room.host} />
      {!room.video && <div className="voice-wave" aria-hidden="true">
        {Array.from({ length: 23 }, (_, i) => <i key={i} style={{ animationDelay: -i * .17 + 's', height: 8 + (i * 13 % 25) }} />)}
      </div>}
      <Hearts burst={hearts} />
      {banner && <div className="gift-flash" key={banner.id}
        style={{ '--gem': banner.gift.color }} aria-hidden="true">
        <banner.gift.icon /><span>{banner.name}<strong>{t(...banner.gift.name)}</strong></span>
      </div>}
      <div className="broadcast-info">
        <h2 id="modal-title">{room.name}</h2>
        <button onClick={() => show({ type: 'profile', data: room.host })}>{host.name} <ArrowUpRight size={16} /></button>
      </div>
    </section>
    <section className="live-chat">
      <div className="chat-title">
        <h3>{t('Live chat','Chat en vivo')}</h3>
        <p>{t(...room.topic)}</p>
      </div>
      <ol ref={log} tabIndex={0} aria-label={t('Room messages','Mensajes de la sala')}
        onScroll={e => {
          const el = e.currentTarget
          autoScroll.current = el.scrollHeight - el.clientHeight - el.scrollTop < 20
        }}>
        {messages.map(({ id, name, text, gift, local }) => <li key={id}
          className={local ? 'local-message' : ''}>
          <b>{name}</b>{' '}{gift ? <span style={{ color: gift.color }}>
            <gift.icon size={17} />{t('sent','envió')} {t(...gift.name)}
          </span> : t(...text)}
        </li>)}
      </ol>
      {choosing && <div className="gift-picker" id="room-gifts">
        {gifts.map(gift => <button key={gift.points} onClick={() => give(gift)} style={{ color: gift.color }}>
          <gift.icon />{t(...gift.name)}
        </button>)}
      </div>}
      <form onSubmit={send} className="chat-form">
        <div className="message-box">
          <input value={draft} maxLength={140} aria-label={t('Message','Mensaje')}
            placeholder={t('Say hello…','Saluda…')} onChange={e => setDraft(e.target.value)} />
          <button disabled={!draft.trim()} aria-label={t('Send message','Enviar mensaje')}><Send /></button>
        </div>
        <button type="button" className="pick-gift" ref={picker} aria-label={t('Virtual gifts','Regalos virtuales')}
          aria-controls={choosing ? 'room-gifts' : undefined} aria-expanded={choosing} onClick={() => setChoosing(!choosing)}><Gift /></button>
        <button type="button" className="send-heart" aria-label={t('Send heart','Enviar corazón')}
          onClick={() => setHearts(value => value + 1)}><Heart fill="currentColor" />{hearts > 0 && <small>{hearts > 99 ? '99+' : hearts}</small>}</button>
      </form>
      <div className="chat-note">{t('Simulated room · Only you see your messages and gifts','Sala simulada · Solo tú ves tus mensajes y regalos')}</div>
    </section>
  </div>
}
