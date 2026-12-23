import { useRef } from 'react'
import useStream from './useStream'
import { AudioLines, BadgeCheck, Eye, Gift, Heart, Music2, Pause, Play } from 'lucide-react'
import { useSite } from '../context'
import { gifts } from '../data/catalog'
import singer from '../assets/singer.jpg'
import './room-preview.css'

const chat: [name: string, en: string, es: string, color: string][] = [
  ['Maya', 'Love this song!', '¡Mi favorita!', '#ffafd5'],
  ['Kai', 'That voice ✨', 'Esa voz ✨', '#91dafa'],
  ['Luna', 'Hi from Lima!', '¡Hola de Lima!', '#f5ce79'],
  ['Sam', 'What a chorus!', '¡Qué estribillo!', '#cab2ff'],
  ['Nina', 'On repeat 💜', 'Otra vez 💜', '#ffafd5'],
  ['Alex', 'Acoustic next?', '¿Una acústica?', '#91dafa'],
  ['Zoe', 'Yes please!', '¡Sí, por favor!', '#f5ce79'],
  ['Ari', 'Here for this 🎶', 'Qué ritmo 🎶', '#cab2ff'],
  ['Noa', 'Hi from Tokyo!', '¡Hola de Tokio!', '#ffafd5'],
  ['Jules', 'Go Aanya!', '¡Vamos Aanya!', '#91dafa'],
  ['Rae', 'Chills ✨', 'Qué emoción ✨', '#f5ce79'],
  ['Elio', 'One more!', '¡Otra más!', '#cab2ff'],
]
const sends = [
  { from: 'Arjun', gift: gifts[3], count: 1 },
  { from: 'Maya', gift: gifts[1], count: 3 },
  { from: 'Kai', gift: gifts[0], count: 5 },
  { from: 'Zoe', gift: gifts[2], count: 2 },
]
const audience = [2418, 2422, 2421, 2429, 2432, 2437, 2435, 2432, 2428, 2426, 2420, 2417]

export default function RoomPreview() {
  const { t, language } = useSite()
  const stage = useRef<HTMLElement>(null)
  const { step, playing, paused, reduced, toggle } = useStream(stage)
  const { from, gift, count } = sends[Math.floor(step / 3) % sends.length]
  const viewers = audience[step % audience.length]
  const label = paused ? t('Play stream preview','Reproducir vista previa') : t('Pause stream preview','Pausar vista previa')

  return (
    <figure ref={stage} className="stage" data-playing={playing}
      aria-label={t('Simulated music stream with Aanya, fan chat and virtual gifts', 'Simulación musical con Aanya, chat y regalos virtuales')}>
      <div aria-hidden="true">
        <div className="orbit" />
        <div className="orbit second" />
        <div className="phone">
          <img src={singer} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
          <div className="stream-shade" />
          <div className="absolute inset-x-[6%] top-[5%] flex items-center justify-between font-semibold">
            <span className="flex items-center gap-1 rounded-full bg-[#ea205e] px-[0.8em] py-[0.3em]"><AudioLines size="1em" /> {t('LIVE','EN VIVO')}</span>
            <span className="flex items-center gap-1 rounded-full bg-black/50 px-[0.8em] py-[0.3em] tabular-nums">
              <Eye size="1.2em" /><span className="viewer-count" key={viewers}>{viewers.toLocaleString(language)}</span>
            </span>
          </div>
          <div className="stream-host">
            <strong>Aanya <BadgeCheck size="1em" fill="#795aff" /></strong>
            <span><Music2 size="1em" /> Late Night Sessions</span>
          </div>
          <div className="absolute inset-x-[6%] bottom-[5%]">
            <div className="stream-chat" key={step}>
              {[0,1,2].map(offset => {
                const [name, en, es, color] = chat[(step + offset) % chat.length]
                return <div key={name}><b style={{color}}>{name}</b> {t(en,es)}</div>
              })}
            </div>
            <div className="flex items-center gap-[0.45em]">
              <span className="grow whitespace-nowrap rounded-full border border-white/25 bg-white/10 px-[0.8em] py-[0.6em] text-white/80">{t('Say hello...','Saluda...')}</span>
              <Gift className="rounded-full bg-purple-600 p-[0.65em]" size="3em" />
              <Heart className="rounded-full bg-pink-500 p-[0.65em]" size="3em" fill="white" />
            </div>
          </div>
        </div>
        <div className="gift-toast" key={from} style={{ '--gift-color': gift.color }}>
          <span className="stream-gift"><gift.icon size="2.5em" /></span>
          <div><b>{from}</b><br />{t('sent ','envió ')}<span className="text-gold">{t(...gift.name)}</span></div>
          <i className="text-[1.6em] font-bold text-gold">×{count}</i>
        </div>
        <div className="reactions">
          <Heart size="1.6em" className="text-pink-400" />
          <Heart size="2.5em" className="text-rose-500" />
          <Heart size="2em" className="text-purple-400" />
          <Heart size="1.35em" className="text-pink-300" />
        </div>
      </div>
      {!reduced && <button type="button" className="stream-toggle" aria-label={label} title={label} onClick={toggle}>
        {paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
      </button>}
    </figure>
  )
}
