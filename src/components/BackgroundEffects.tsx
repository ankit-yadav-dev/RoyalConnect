import './background-effects.css'

export type ParticleType = 'star' | 'note' | 'heart' | 'dust'

type BackgroundEffectsProps = {
  primaryColor: string
  secondaryColor: string
  particleColor: string
  particleType: ParticleType
  density: number
  speed: number
  active: boolean
  lowEnd: boolean
}

const PARTICLE_POSITIONS = [7, 20, 34, 48, 63, 77, 91, 13, 57, 84]
const PARTICLE_SYMBOLS = ['♪', '♫', '♪', '♫']

export default function BackgroundEffects({
  primaryColor,
  secondaryColor,
  particleColor,
  particleType,
  density,
  speed,
  active,
  lowEnd,
}: BackgroundEffectsProps) {
  const particleCount = Math.max(0, Math.min(PARTICLE_POSITIONS.length, Math.floor(density)))

  return (
    <div
      className="site-effects"
      aria-hidden="true"
      data-active={active}
      data-low-end={lowEnd}
      style={
        {
          '--effect-primary': primaryColor,
          '--effect-secondary': secondaryColor,
          '--effect-particle': particleColor,
          '--effect-speed': `${Math.max(1, speed)}s`,
        } as React.CSSProperties
      }
    >
      <span className="site-effect-glow is-primary" />
      <span className="site-effect-glow is-secondary" />
      <div className="site-effect-particles">
        {PARTICLE_POSITIONS.slice(0, particleCount).map((position, index) => (
          <i
            key={position}
            className={`site-effect-particle is-${particleType}`}
            style={{
              left: `${position}%`,
              animationDelay: `${index * 1.7}s`,
              animationDuration: `${speed + (index % 3) * 2}s`,
            }}
          >
            {particleType === 'note' ? PARTICLE_SYMBOLS[index % PARTICLE_SYMBOLS.length] : null}
          </i>
        ))}
      </div>
    </div>
  )
}
