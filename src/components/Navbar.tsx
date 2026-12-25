'use client'

import type { SectionId } from '../types'
import { useEffect, useRef, useState } from 'react'
import { Download, Globe, Menu, X } from 'lucide-react'
import { navigation } from '../data/navigation'
import { useSite } from '../context'

import Brand from './Brand'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<SectionId>('home')
  const toggle = useRef<HTMLButtonElement>(null)
  const { t, language, setLanguage, show, guest } = useSite()
  useEffect(() => {
    const targets = navigation.map(([id]) => ({ id, element: document.getElementById(id) }))
    function update() {
      setActive(targets.filter(({ element }) => element && element.getBoundingClientRect().top <= 110).at(-1)?.id || 'home')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  const login = <button className="login" onClick={() => {
    if (open) toggle.current?.focus()
    setOpen(false)
    show({ type: 'login' })
  }}>{guest ? t('Guest','Invitado') : t('Login','Entrar')}</button>
  return (
    <header className="site-header" onKeyDown={e => {
      if (e.key === 'Escape' && open) { setOpen(false); toggle.current?.focus() }
    }} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <div className="shell topbar">
        <Brand onClick={() => setOpen(false)} />
        <button ref={toggle} className="toggle" aria-controls="navigation" aria-expanded={open}
          aria-label={t('Menu','Menú')} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        <nav id="navigation" aria-label={t('Main','Principal')} className={open ? 'expanded' : ''}>
          {navigation.map(([id,en,es]) => <a key={id} href={'#'+id} aria-current={active === id ? 'location' : undefined}
            onClick={() => setOpen(false)}>{t(en,es)}</a>)}
          {login}
        </nav>
        <div className="tools">
          <label className="language"><Globe size={17} />{language.toUpperCase()}
            <select aria-label={t('Language','Idioma')} value={language} onChange={e => {
              const value = e.currentTarget.value
              setLanguage(value === 'es' || value === 'hi' ? value : 'en')
              setOpen(false)
            }}>
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="hi">हिन्दी</option>
            </select>
          </label>
          {login}
          <a className="gold-btn" href="#download-app" aria-label={t('Download App','Descargar app')} onClick={() => setOpen(false)}>
            <Download size={17} /><span>{t('Download App','Descargar app')}</span>
          </a>
        </div>
      </div>
    </header>
  )
}
