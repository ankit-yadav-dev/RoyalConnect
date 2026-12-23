import type { Dispatch, SetStateAction } from 'react'
import type { LucideIcon } from 'lucide-react'

export type Language = 'en' | 'es' | 'hi'
export type Localized = readonly [en: string, es: string]
export type SectionId = 'home' | 'features' | 'live-rooms' | 'creator-spotlight' | 'pk-battle'
  | 'safety' | 'virtual-gifting' | 'community' | 'download-app' | 'stats'
export type NavigationItem = readonly [id: SectionId, ...Localized]
export type FeatureArtName = 'mic' | 'gift' | 'battle'
export type Feature = [art: FeatureArtName, title: string, description: string, target: SectionId]
export type RoomMode = [icon: LucideIcon, title: string, description: string]

export interface Creator {
  name: string
  city: string
  genre: string
  fans: number
  bio: Localized
}

export interface LiveRoom {
  host: number
  name: string
  video: boolean
  viewers: number
  topic: Localized
}

export interface Gift {
  art: 'rose' | 'moon' | 'star' | 'crown'
  name: Localized
  icon: LucideIcon
  points: number
  color: string
}

export interface Battle {
  teams: [LiveRoom, LiveRoom]
  scores: [number, number]
  duration: number
}

export interface Statistic {
  label: string
  value: string
  icon: LucideIcon
}

export type ChatMessage = { name: string; local?: boolean } & (
  | { text: Localized; gift?: never }
  | { gift: Gift; text?: never }
)
export type ChatEntry = ChatMessage & { id: number }

export type Modal =
  | { type: 'login'; data?: never }
  | { type: 'app'; data: 'iOS' | 'Android' }
  | { type: 'profile'; data: number }
  | { type: 'room'; data: LiveRoom }

export type PreviewProps = Modal & { close: () => void }
export interface SiteContext {
  language: Language
  setLanguage: Dispatch<SetStateAction<Language>>
  t: (...labels: Localized) => string
  show: (modal: Modal) => void
  guest: boolean
  setGuest: Dispatch<SetStateAction<boolean>>
  following: number[]
  setFollowing: Dispatch<SetStateAction<number[]>>
}
