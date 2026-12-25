'use client'

import { useState } from 'react'
import { BadgeCheck, Check, RotateCcw, Sparkles, Star } from 'lucide-react'
import GiftArt from '../components/GiftArt'
import { gifts } from '../data/catalog'
import { useSite } from '../context'
import './gifting.css'

const goal = 500
const sparks = Array.from({ length: 24 }, (_, i) => ({
  transform: 'rotate(' + i * 15 + 'deg)',
  animationDelay: (i % 4) * 65 + 'ms',
}))

export default function VirtualGifting() {
  const { t, language } = useSite()
  const [selected, setSelected] = useState(gifts[3])
  const [stars, setStars] = useState(0)
  const [preview, setPreview] = useState(0)
  const [sent, setSent] = useState(false)
  const unlocked = stars >= goal
  const label = t(...selected.name)
  const reward = '+' + selected.points + t(' stars',' estrellas')

  function play(send: boolean) {
    setPreview(n => n + 1)
    setSent(send)
    if (send) setStars(n => n + selected.points)
  }

  return <section id="virtual-gifting" className="shell band split" aria-labelledby="gift-heading">
    <div>
      <p className="eyebrow">{t('Virtual gifts & rewards','Regalos y recompensas')}</p>
      <h2 id="gift-heading">{t('Send a little','Regala un poco de')} <em>{t('magic','magia')}</em></h2>
      <p className="copy">{t(
        'Pick a gift to preview its effect. Send stars to help a creator earn the Spotlight badge.',
        'Elige un regalo para ver su efecto. Envía estrellas para que un creador consiga la insignia Destacado.'
      )}</p>
      <div className="gift-grid">{gifts.map(gift => <button key={gift.art} aria-pressed={selected === gift}
        onClick={() => { setSelected(gift); play(false) }} style={{ '--jewel': gift.color }}>
        <GiftArt gift={gift} />
        <strong>{t(...gift.name)}</strong>
        <span><Star size={14} fill="currentColor" />{gift.points} {t('stars','estrellas')}</span>
        {selected === gift && <Check className="gift-check" size={17} />}
      </button>)}</div>
    </div>
    <div className="gift-stage" style={{ '--jewel': selected.color }} data-art={selected.art}>
      <div className="gift-show" aria-hidden="true">
        <div className="gift-podium" />
        <div key={preview} className="gift-display">
          <div className="gift-rays" />
          {sparks.map((style, i) => <i key={i} style={style} />)}
          <GiftArt gift={selected} />
          {sent && <b>{reward}</b>}
        </div>
      </div>
      <div role="status" aria-atomic="true">
        <h3>{label}</h3>
        <p>{sent ? t('Sent','Enviado') : t('Preview','Vista previa')} · {reward}</p>
        <span className="sr-only">{stars} {t('stars','estrellas')} {unlocked && t('Spotlight unlocked','Insignia desbloqueada')}</span>
      </div>
      <button className="gold-btn" onClick={() => play(true)}>
        <Sparkles size={18} />{t('Send gift','Enviar regalo')}
      </button>
      <small>{t('Free simulation · No purchase','Simulación gratuita · Sin compras')}</small>
      <div className="gift-progress">
        <span><BadgeCheck size={19} />{unlocked ? t('Spotlight unlocked','Insignia desbloqueada') : t('Spotlight badge','Insignia Destacado')}</span>
        <b>{stars.toLocaleString(language)}{!unlocked && ' / ' + goal} <Star size={13} fill="currentColor" /></b>
        {stars > 0 && <button aria-label={t('Reset rewards','Reiniciar recompensas')} title={t('Reset rewards','Reiniciar recompensas')}
          onClick={() => { setStars(0); setSent(false) }}><RotateCcw size={16} /></button>}
        <div><span style={{ width: Math.min(100, stars / goal * 100) + '%' }} /></div>
      </div>
    </div>
  </section>
}
