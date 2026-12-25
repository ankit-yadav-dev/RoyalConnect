'use client'

import type { NavigationItem } from '../types'
import Brand from './Brand'
import { navigation } from '../data/navigation'
import { useSite } from '../context'

const year = new Date().getFullYear()

export default function Footer() {
  const {t} = useSite()
  const columns: [string, NavigationItem[]][] = [
    [t('Explore','Explora'), navigation.slice(1,4)],
    [t('Community','Comunidad'), [navigation[4],['virtual-gifting','Virtual gifts','Regalos'],['community','Creator posts','Publicaciones']]],
    [t('Platform','Plataforma'), [navigation[5],['download-app','Download app','Descargar app'],['home','Back to top ↑','Volver arriba ↑']]],
  ]
  return <footer className="shell">
    <div className="footer-grid">
      <div><Brand /><p className="mt-3 text-lavender">{t('Live entertainment preview','Demo de entretenimiento en vivo')}</p></div>
      {columns.map(([title,links]) => <nav aria-label={title} key={title}>
        <strong>{title}</strong>
        {links.map(([id,en,es]) => <a key={id} href={'#'+id}>{t(en,es)}</a>)}
      </nav>)}
    </div>
    <p className="border-t border-white/10 py-6 text-sm text-lavender">© {year} INDIGO · {t('Fictional profiles and sample data','Perfiles y datos ficticios')}</p>
  </footer>
}
