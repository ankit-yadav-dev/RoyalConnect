'use client'

import { Smartphone, TabletSmartphone } from 'lucide-react'
import { useSite } from '../context'

export default function DownloadApp() {
  const { t, show } = useSite()
  return <section id="download-app" className="shell band download">
    <p className="eyebrow">{t('Download app · Coming soon','Descargar app · Próximamente')}</p>
    <h2>{t('Take the stage','Lleva el escenario')} <em>{t('anywhere','contigo')}</em></h2>
    <div className="flex flex-wrap justify-center gap-4 mt-8">
      <button className="gold-btn" onClick={() => show({ type: 'app', data: 'iOS' })}><Smartphone />{t('App for iOS','App para iOS')}</button>
      <button className="gold-btn" onClick={() => show({ type: 'app', data: 'Android' })}><TabletSmartphone />{t('App for Android','App para Android')}</button>
    </div>
  </section>
}
