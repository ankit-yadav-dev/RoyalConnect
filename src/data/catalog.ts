import type { Creator, LiveRoom, Gift, Battle } from '../types'
import { Crown, Gem, Orbit, Rose } from 'lucide-react'

export const creators: Creator[] = [
  { name: 'Leo Costa', city: 'São Paulo', genre: 'House', fans: 86000, bio: ['I mix vinyl and take requests from the dance floor.', 'Mezclo vinilos y acepto peticiones de la pista.'] },
  { name: 'Zuri Cole', city: 'Lagos', genre: 'Soul', fans: 112000, bio: ['Tell me your favorite record and I’ll tell you its story.', 'Dime tu disco favorito y te contaré su historia.'] },
  { name: 'Jun Park', city: 'Seoul', genre: 'Indie', fans: 64000, bio: ['One guitar, a loop pedal and your song ideas.', 'Una guitarra, un pedal de loop y tus ideas.'] },
  { name: 'Alba Ruiz', city: 'Madrid', genre: 'Podcast', fans: 92000, bio: ['I collect funny stories about moving to a new city.', 'Colecciono historias divertidas sobre mudarse a otra ciudad.'] },
]
export const rooms: LiveRoom[] = [
  { host: 0, name: 'Neon Terrace', video: true, viewers: 3814, topic: ['Brazilian house at sunset', 'House brasileño al atardecer'] },
  { host: 1, name: 'Gold Frequency', video: false, viewers: 2127, topic: ['The records that raised us', 'Los discos de nuestra infancia'] },
  { host: 2, name: 'Blue Hour', video: true, viewers: 1632, topic: ['Acoustic covers by request', 'Versiones acústicas a petición'] },
  { host: 3, name: 'Café Rosa', video: false, viewers: 980, topic: ['First nights in a new city', 'Primeras noches en otra ciudad'] },
]
export const battles: Battle[] = [
  { teams: [rooms[0], rooms[2]], scores: [8450, 6720], duration: 102 },
  { teams: [rooms[1], rooms[3]], scores: [5230, 6910], duration: 138 },
]
export const gifts: Gift[] = [
  { name: ['Velvet Rose','Rosa de terciopelo'], art: 'rose', icon: Rose, points: 10, color: '#ff8daf' },
  { name: ['Moonstone','Piedra lunar'], art: 'moon', icon: Gem, points: 50, color: '#83daff' },
  { name: ['Starlight','Luz estelar'], art: 'star', icon: Orbit, points: 100, color: '#c499ff' },
  { name: ['Royal Crown','Corona real'], art: 'crown', icon: Crown, points: 250, color: '#ffd887' },
]
