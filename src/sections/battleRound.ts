import type { Battle, Gift } from '../types'
import { gifts } from '../data/catalog'

export type Side = 0 | 1
export interface Round extends Battle {
  initialScores: Battle['scores']
  remaining: number
  paused: boolean
  selected: Side
  effect: { id: number; side: Side; gift: Gift | null; local: boolean } | null
}

type Action =
  | { type: 'select'; side: Side }
  | { type: 'send'; gift: Gift | null }
  | { type: 'tick' | 'pause' | 'replay' }

export function startRound(battle: Battle): Round {
  return { ...battle, initialScores: battle.scores, remaining: battle.duration, paused: false, selected: 0, effect: null }
}

function award(round: Round, side: Side, gift: Gift | null, local: boolean): Round {
  const scores: Round['scores'] = [...round.scores]
  scores[side] += gift?.points ?? 1
  return { ...round, scores, effect: { id: (round.effect?.id ?? 0) + 1, side, gift, local } }
}

export function updateRound(round: Round, action: Action): Round {
  if (round.remaining === 0) {
    if (action.type !== 'replay') return round
    return startRound({ ...round, scores: round.initialScores })
  }
  if (action.type === 'select') return { ...round, selected: action.side }
  if (action.type === 'pause') return { ...round, paused: !round.paused }
  if (round.paused) return round
  if (action.type === 'send') return award(round, round.selected, action.gift, true)
  if (action.type !== 'tick') return round

  const remaining = round.remaining - 1
  const elapsed = round.duration - remaining
  const next = { ...round, remaining }
  if (!remaining || elapsed % 4 !== 0) return next

  // Simulated audience gifts alternate between the two rooms.
  const turn = elapsed / 4
  const side = turn % 2 === 1 ? 1 : 0
  return award(next, side, gifts[(turn + Math.floor(turn / 4)) % gifts.length], false)
}

export function clockLabel(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
}

