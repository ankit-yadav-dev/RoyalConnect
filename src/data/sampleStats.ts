import type { Statistic } from '../types'
import { UsersRound, Radio, Gift, Globe2 } from 'lucide-react'

export const sampleStats: Statistic[] = [
  { label: 'Members', value: '1M+', icon: UsersRound },
  { label: 'Live creators', value: '50K+', icon: Radio },
  { label: 'Gifts sent', value: '10M+', icon: Gift },
  { label: 'Countries', value: '80+', icon: Globe2 },
]
