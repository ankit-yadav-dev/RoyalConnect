'use client'

import { ShieldCheck } from 'lucide-react'
import { useSite } from '../context'

export default function SafetySection() {
  const { t } = useSite()
  const topics = [
    [t('Room rules','Normas de la sala'),t('Ask before sharing recordings. Keep chat free of harassment, hate speech and private contact details.', 'Pide permiso para compartir grabaciones. Evita el acoso, el discurso de odio y los datos privados en el chat.')],
    [t('Mute, block and report','Silenciar, bloquear y denunciar'),t('Planned controls will let you mute a conversation, block a profile or flag a message for review. This demo does not submit reports.', 'Los controles previstos permitirán silenciar, bloquear perfiles o marcar mensajes para revisión. Esta demo no envía denuncias.')],
    [t('Moderation and privacy','Moderación y privacidad'),t('The proposed moderation flow includes host controls and a review queue. All profiles here are fictional. This preview never requests camera or microphone access.', 'El diseño incluye controles para anfitriones y una cola de revisión. Los perfiles son ficticios. Esta demo no pide acceso a cámara ni micrófono.')],
  ]
  return <section id="safety" className="shell band split">
    <div>
      <p className="eyebrow flex items-center gap-2"><ShieldCheck />{t('Safety & moderation','Seguridad y moderación')}</p>
      <h2>{t('Your space,','Tu espacio,')} <em>{t('your rules','tus reglas')}</em></h2>
    </div>
    <div>{topics.map(([title,body]) => <details key={title}><summary>{title}</summary><p>{body}</p></details>)}</div>
  </section>
}
