'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Check, Crown, Heart, Pause, Play, RotateCcw, Swords, Timer, X } from 'lucide-react'
import { battles, creators, gifts } from '../data/catalog'
import Portrait from '../components/Portrait'
import BackgroundEffects from '../components/BackgroundEffects'
import { useSite } from '../context'
import useSectionMotion from '../hooks/useSectionMotion'
import { clockLabel, startRound, updateRound, type Round, type Side } from './battleRound'
import './battle.css'

const CLASH_SPARKS = Array.from({ length: 8 }, (_, i) => ({
  top: `${12 + i * 10}%`,
  delay: `${i * 0.35}s`,
  dx: `${(i % 2 === 0 ? -1 : 1) * (10 + (i % 3) * 8)}px`,
  desktopOnly: i % 2 === 1,
}))
const PULSE_PARTICLES = Array.from({ length: 6 }, (_, i) => ({
  left: `${18 + i * 12}%`,
  delay: `${i * 55}ms`,
  drift: `${(i % 2 === 0 ? -1 : 1) * (8 + (i % 3) * 10)}px`,
}))
const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  left: `${8 + (i * 84) / 17}%`,
  delay: `${(i % 6) * 90}ms`,
  dur: `${1.8 + (i % 4) * 0.35}s`,
  drift: `${(i % 2 === 0 ? -1 : 1) * (14 + (i % 5) * 10)}px`,
  rot: `${(i % 2 === 0 ? 1 : -1) * (200 + i * 25)}deg`,
  alt: i % 3 === 0,
}))

function ArenaBackground({
  round,
  visible,
  active,
  matchIndex,
  lowEnd,
}: {
  round: Round
  visible: boolean
  active: boolean
  matchIndex: number
  lowEnd: boolean
}) {
  const [left, right] = round.scores
  const total = Math.max(left + right, 1)
  const share = (100 * left) / total
  const clash = Math.max(30, Math.min(70, share))
  const leader: Side | null = left === right ? null : left > right ? 0 : 1
  const urgent = round.remaining > 0 && round.remaining <= 10
  const finished = round.remaining === 0
  const running = active && visible && !round.paused

  return (
    <div
      className="arena-bg"
      aria-hidden="true"
      data-running={running}
      data-urgent={urgent}
      style={{ '--split': `${clash.toFixed(1)}%` } as CSSProperties}
    >
      <BackgroundEffects
        primaryColor="#d43dff"
        secondaryColor="#3b72ff"
        particleColor="#fff4c8"
        particleType="star"
        density={5}
        speed={21}
        active={running}
        lowEnd={lowEnd}
      />

      <div className="arena-spot arena-spot-left" />
      <div className="arena-spot arena-spot-right" />

      <div className="arena-clash">
        <span className="arena-clash-line" />
        {CLASH_SPARKS.map((spark, i) => (
          <i
            key={i}
            className={`arena-spark${spark.desktopOnly ? ' is-desktop' : ''}`}
            style={
              {
                top: spark.top,
                animationDelay: spark.delay,
                '--spark-dx': spark.dx,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {round.effect && round.remaining > 0 && (
        <div
          key={`${matchIndex}-${round.effect.id}`}
          className={`arena-pulse-wave ${round.effect.side === 0 ? 'is-left' : 'is-right'}`}
        >
          <span className="arena-pulse-flash" />
          {PULSE_PARTICLES.map((p, i) => (
            <i
              key={i}
              style={
                {
                  left: p.left,
                  animationDelay: p.delay,
                  '--p-drift': p.drift,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      {finished && (
        <div
          key={`win-${matchIndex}-${leader ?? 'tie'}`}
          className={`arena-confetti ${leader === 0 ? 'is-left' : leader === 1 ? 'is-right' : 'is-tie'}`}
        >
          {CONFETTI.map((piece, i) => (
            <i
              key={i}
              className={piece.alt ? 'is-alt' : undefined}
              style={
                {
                  left: piece.left,
                  animationDelay: piece.delay,
                  animationDuration: piece.dur,
                  '--c-drift': piece.drift,
                  '--c-rot': piece.rot,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

    </div>
  )
}

type DispatchRound = (action: Parameters<typeof updateRound>[1]) => void
const sides: Side[] = [0, 1]

function Scoreboard({ round, dispatch, interactive = false }: {
  round: Round
  dispatch: DispatchRound
  interactive?: boolean
}) {
  const { t, language } = useSite()
  const { remaining, paused, teams, scores, effect, selected } = round
  const [left, right] = scores
  const share = 100 * left / (left + right)
  const leader = left === right ? null : left > right ? 0 : 1
  const pauseLabel = paused ? t('Resume battle','Reanudar batalla') : t('Pause battle','Pausar batalla')
  const result = leader === null ? t('Draw','Empate') : t(teams[leader].name + ' wins!', '¡Gana ' + teams[leader].name + '!')

  return <div className="pk-board">
    <div className="pk-clock" data-urgent={remaining <= 10}>
      <Timer size={17} />
      <span role="timer">{clockLabel(remaining)}</span>
      {remaining > 0 && <button aria-label={pauseLabel} title={pauseLabel} onClick={() => dispatch({ type: 'pause' })}>
        {paused ? <Play size={16} /> : <Pause size={16} />}
      </button>}
    </div>
    <div className="pk-teams">
      {sides.map(side => {
        const { host, name } = teams[side]
        const content = <>
          <span className="pk-avatar">
            <Portrait host={host} />
            {leader === side && <Crown className="pk-crown" fill="currentColor" />}
            {effect?.side === side && remaining > 0 && <span key={effect.id} className="pk-burst" aria-hidden="true">
              {effect.gift ? <effect.gift.icon color={effect.gift.color} /> : <Heart fill="#ff6699" />}
              +{effect.gift?.points ?? 1}
            </span>}
          </span>
          <strong>{name}</strong>
          <span className="pk-host">{creators[host].name}</span>
          <b key={scores[side]}>{scores[side].toLocaleString(language)}</b>
        </>
        return interactive && remaining > 0 ?
          <button key={host} className="pk-team" aria-pressed={selected === side} aria-label={name}
            onClick={() => dispatch({ type: 'select', side })}>
            {content}
            {selected === side && <Check className="pk-check" size={19} />}
          </button> :
          <div key={host} className="pk-team">{content}</div>
      })}
      <i className="pk-vs">VS</i>
    </div>
    <div className="pk-track" aria-hidden="true">
      <div style={{ width: share + '%' }} />
    </div>
    <div className="pk-status" role="status">
      {!remaining ? <strong>{result}</strong> : paused ? t('Round paused','Ronda en pausa') :
        effect ? <>
          {effect.gift ? <effect.gift.icon size={18} color={effect.gift.color} /> : <Heart size={17} />}
          {effect.local ? t('You','Tú') : t('Fans','Fans')} · {teams[effect.side].name} +{effect.gift?.points ?? 1}
        </> : t('Simulated round','Ronda de muestra')}
    </div>
  </div>
}

function BattleControls({ round, dispatch }: { round: Round; dispatch: DispatchRound }) {
  const { t } = useSite()
  if (!round.remaining) return <button className="gold-btn" onClick={() => dispatch({ type: 'replay' })}>
    <RotateCcw size={18} />{t('Play again','Jugar de nuevo')}
  </button>
  return <>
    <p className="pk-tip">{t('Select a room to support','Elige una sala para apoyar')} · <b>{round.teams[round.selected].name}</b></p>
    <div className="pk-gifts">
      {gifts.map(gift => <button key={gift.points} disabled={round.paused}
        onClick={() => dispatch({ type: 'send', gift })}>
        <gift.icon color={gift.color} />
        <span>{t(...gift.name)}</span>
        <b>+{gift.points}</b>
      </button>)}
    </div>
    <button className="gold-btn" disabled={round.paused} onClick={() => dispatch({ type: 'send', gift: null })}>
      <Heart size={17} fill="currentColor" />{t('Cheer','Animar')} +1
    </button>
  </>
}

export default function PKBattle({ active }: { active: boolean }) {
  const { t } = useSite()
  const [index, setIndex] = useState(0)
  const [rounds, setRounds] = useState(() => battles.map(startRound))
  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const section = useRef<HTMLElement>(null)
  const motion = useSectionMotion(section)
  const round = rounds[index]
  const shouldTick = active && motion.pageVisible && !round.paused &&
    round.remaining > 0 && (motion.inView || open)

  const dispatch = useCallback<DispatchRound>(action => {
    setRounds(current => current.map((item, i) => i === index ? updateRound(item, action) : item))
  }, [index])

  useEffect(() => {
    if (open) dialog.current?.showModal()
  }, [open])

  useEffect(() => {
    if (!shouldTick) return
    const interval = window.setInterval(() => dispatch({ type: 'tick' }), 1000)
    return () => window.clearInterval(interval)
  }, [dispatch, shouldTick])

  return <section id="pk-battle" className="arena" ref={section} data-running={motion.active && active}>
    <ArenaBackground
      round={round}
      visible={motion.inView && motion.pageVisible}
      active={active && !motion.reduced}
      matchIndex={index}
      lowEnd={motion.lowEnd}
    />
    <div className="shell band split">
      <div>
        <p className="eyebrow">{t('PK Battles','Batallas PK')}</p>
        <h2>{t('Room vs.','Sala contra')} <em>{t('room','sala')}</em></h2>
        <p className="copy">{t('Two rooms share one stage. Cheer for a point or send a virtual gift to boost your team. The room with the most points at zero takes the crown.', 'Dos salas comparten el escenario. Anima para sumar un punto o envía un regalo virtual. Al terminar el tiempo, gana la sala con más puntos.')}</p>
        <button className="gold-btn" aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <Swords size={19} />{round.remaining ? t('Preview battle','Ver batalla') : t('View results','Ver resultados')}
        </button>
      </div>
      <div>
        <Scoreboard key={index} round={round} dispatch={dispatch} />
        <div className="chips justify-center mt-5">
          {battles.map((battle,i) => <button key={battle.teams[0].name} aria-pressed={index === i} onClick={() => setIndex(i)}>{t('Match','Partida')} {i+1}</button>)}
        </div>
      </div>
    </div>
    <dialog className="pk-dialog" ref={dialog} aria-labelledby="pk-title" onClose={() => setOpen(false)}
      onClick={event => { if (event.target === dialog.current) dialog.current?.close() }}>
      {open && <div className="pk-content">
        <button className="dismiss" aria-label={t('Close','Cerrar')} onClick={() => dialog.current?.close()}><X /></button>
        <h2 id="pk-title"><Swords size={19} />{t('PK Battle','Batalla PK')} · {t('Match','Partida')} {index+1}</h2>
        <Scoreboard round={round} dispatch={dispatch} interactive />
        <BattleControls round={round} dispatch={dispatch} />
        <small>{t('Simulated battle · All gifts are free','Batalla simulada · Todos los regalos son gratis')}</small>
      </div>}
    </dialog>
  </section>
}
