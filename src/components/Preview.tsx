'use client'

import type { PreviewProps } from '../types'
import LiveSession from './LiveSession'
import { useEffect, useRef } from 'react'
import { X, Crown } from 'lucide-react'
import { useSite } from '../context'
import CreatorProfile from './CreatorProfile'

export default function Preview({ type, data, close }: PreviewProps) {
  const { t, guest, setGuest } = useSite()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])
  useEffect(() => { ref.current?.querySelector('button')?.focus() }, [type])

  let title, content
  if (type === 'profile') {
    content = <CreatorProfile host={data} close={close} />
  } else if (type === 'room') {
    content = <LiveSession room={data} close={close} />
  } else if (type === 'login') {
    title = guest ? t('Guest profile','Perfil de invitado') : t('Login','Entrar')
    content = <>
      <Crown size={54} className="text-gold" />
      <p>{guest ? t('You’re exploring as a guest.', 'Estás explorando como invitado.') : t('Try the guest experience without an account. No password or personal details needed.', 'Explora como invitado sin cuenta, contraseña ni datos personales.')}</p>
      <button className="gold-btn" onClick={() => { setGuest(!guest); close() }}>
        {guest ? t('Exit guest mode','Salir del modo invitado') : t('Continue as guest','Continuar como invitado')}
      </button>
    </>
  } else {
    title = 'INDIGO · ' + data
    content = <>
      <p>{t('The app is coming soon. For now, explore the sample rooms here in your browser.', 'La app estará disponible próximamente. Explora las salas de muestra en el navegador.')}</p>
      <a className="gold-btn" href="#live-rooms" onClick={close}>{t('Explore rooms','Ver salas')}</a>
    </>
  }
  return <dialog ref={ref} className={type === 'room' ? 'live-dialog' : 'preview'} aria-labelledby="modal-title" onCancel={close}
    onClick={e => { if (e.target === ref.current) close() }}>
    {type === 'room' || type === 'profile' ? content : <div>
      <button className="dismiss" aria-label={t('Close','Cerrar')} onClick={close}><X /></button>
      <p className="eyebrow">{t('Interactive demo','Demo interactiva')}</p>
      <h2 id="modal-title">{title}</h2>
      {content}
    </div>}
  </dialog>
}


