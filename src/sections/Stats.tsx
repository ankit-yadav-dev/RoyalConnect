'use client'

import { useRef } from 'react'
import { useSite } from '../context'
import { sampleStats } from '../data/sampleStats'
import useCountUp from '../hooks/useCountUp'
import useSectionMotion from '../hooks/useSectionMotion'

const parsedStats = sampleStats.map(({ value }) => {
  const match = value.match(/^(\d+(?:\.\d+)?)(.*)$/)
  const target = match ? Number(match[1]) : 0
  const suffix = match ? match[2] : ''
  const decimals = target > 0 && target < 10 ? 1 : 0
  return { raw: value, target, suffix, decimals }
})

function formatStat(index: number, progress: number) {
  const { raw, target, suffix, decimals } = parsedStats[index]
  if (progress >= 1) return raw
  const current = target * progress
  const formatted = decimals > 0 ? current.toFixed(decimals) : String(Math.round(current))
  return `${formatted}${suffix}`
}

export default function Stats() {
  const { t } = useSite()
  const sectionRef = useRef<HTMLElement>(null)
  const motion = useSectionMotion(sectionRef, 0.2)
  const progress = useCountUp(motion.active, 2000, motion.reduced)

  return (
    <section
      ref={sectionRef}
      id="stats"
      aria-labelledby="stats-title"
      className="border-b border-gold/15 bg-linear-to-r from-[#12102b] via-[#211643] to-[#12102b] py-8 sm:py-10"
    >
      <div className="shell">
        <h2 id="stats-title" className="mb-6 text-center text-xs font-medium tracking-[.15em] text-lavender/80 uppercase">
          {t('Community stats · Sample data','Comunidad · Datos de muestra')}
        </h2>
        <dl className="grid grid-cols-2 gap-y-7 lg:grid-cols-4">
          {sampleStats.map(({ label, value, icon: Icon }, i) => (
            <div key={label} className="stat">
              <dt className="text-sm text-lavender sm:text-base">
                <Icon aria-hidden="true" className="stat-icon" strokeWidth={1.6} />
                {t(label, ['Miembros','Creadores','Regalos enviados','Países'][i])}
              </dt>
              <dd className="text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl xl:text-[2.65rem]">
                <span className="sr-only">{value}</span>
                <span aria-hidden="true">{formatStat(i, progress)}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
