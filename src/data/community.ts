import type { Localized } from '../types'

export type PostCategory = 'poll' | 'moment' | 'backstage'
export type FeedFilter = 'all' | PostCategory | 'following'
export type ReactionKey = 'fire' | 'crown' | 'sparkle' | 'music'

export interface PostReply {
  id: string
  host: number
  text: Localized
  time: Localized
  likes: number
}

export interface PostHighlight {
  kind: 'track' | 'replay' | 'note'
  eyebrow: Localized
  title: Localized
  meta: Localized
}

export interface CommunityPost {
  id: string
  host: number
  category: PostCategory
  tag: Localized
  pinned?: boolean
  likes: number
  shares: number
  time: Localized
  text: Localized
  highlight?: PostHighlight
  reactions: Record<ReactionKey, number>
  replies: PostReply[]
  poll?: { label: Localized; votes: number }[]
}

export const reactionPalette: { key: ReactionKey; emoji: string; label: Localized }[] = [
  { key: 'fire', emoji: '🔥', label: ['Fire', 'Fuego'] },
  { key: 'crown', emoji: '👑', label: ['Royal', 'Real'] },
  { key: 'sparkle', emoji: '✨', label: ['Magic', 'Magia'] },
  { key: 'music', emoji: '🎶', label: ['Vibes', 'Vibra'] },
]

export const quickComments: Localized[] = [
  ['Pure magic!', '¡Pura magia!'],
  ['Encore please!', '¡Otro bis!'],
  ['Saved for Sunday', 'Guardado para el domingo'],
  ['See you live', 'Nos vemos en vivo'],
]

export const composerMoods: { category: PostCategory; label: Localized }[] = [
  { category: 'moment', label: ['Moment', 'Momento'] },
  { category: 'backstage', label: ['Request', 'Petición'] },
  { category: 'poll', label: ['Idea', 'Idea'] },
]

export const hostAccents = ['#9561ff', '#ed9a48', '#34b6e1', '#ef61a8'] as const

export const posts: CommunityPost[] = [
  {
    id: 'jun-encore-poll',
    host: 2,
    category: 'poll',
    tag: ['Encore poll', 'Votación'],
    pinned: true,
    likes: 83,
    shares: 19,
    time: ['12 min ago', 'Hace 12 min'],
    text: [
      'Sunday’s encore is yours. Should we close Blue Hour with a stripped-back ballad or a full loop pedal build?',
      'El bis del domingo es tuyo. ¿Cerramos Blue Hour con una balada acústica o un set completo con pedal de loop?',
    ],
    poll: [
      { label: ['Acoustic ballad', 'Balada acústica'], votes: 38 },
      { label: ['Loop pedal set', 'Set con pedal de loop'], votes: 26 },
      { label: ['Vinyl duet with Leo', 'Dúo en vinilo con Leo'], votes: 44 },
    ],
    reactions: { fire: 14, crown: 9, sparkle: 18, music: 27 },
    replies: [
      {
        id: 'jun-r1',
        host: 0,
        time: ['9 min ago', 'Hace 9 min'],
        likes: 16,
        text: ['Vinyl duet! I’ll pack the warm bass plates.', '¡Dúo en vinilo! Llevo los discos con bajo cálido.'],
      },
      {
        id: 'jun-r2',
        host: 2,
        time: ['6 min ago', 'Hace 6 min'],
        likes: 21,
        text: ['Leo, bring your vinyl and we’ll make it the finale.', 'Leo, trae tus vinilos y hacemos el gran final.'],
      },
    ],
  },
  {
    id: 'zuri-vinyl-moment',
    host: 1,
    category: 'moment',
    tag: ['Show moment', 'Momento'],
    likes: 124,
    shares: 31,
    time: ['28 min ago', 'Hace 28 min'],
    text: [
      'That last track was my dad’s favorite. Thanks for singing every word with me across three time zones!',
      'La última canción era la favorita de mi papá. ¡Gracias por cantarla conmigo desde tres zonas horarias!',
    ],
    highlight: {
      kind: 'track',
      eyebrow: ['Replay highlight', 'Momento destacado'],
      title: ['Midnight Brass (Live Take)', 'Midnight Brass (En vivo)'],
      meta: ['03:42 peak chorus · 2.1k singing', '03:42 estribillo · 2.1k cantando'],
    },
    reactions: { fire: 29, crown: 22, sparkle: 34, music: 19 },
    replies: [
      {
        id: 'zuri-r1',
        host: 3,
        time: ['22 min ago', 'Hace 22 min'],
        likes: 14,
        text: ['My mum used to play it every Saturday morning!', '¡Mi madre la ponía todos los sábados por la mañana!'],
      },
      {
        id: 'zuri-r2',
        host: 2,
        time: ['18 min ago', 'Hace 18 min'],
        likes: 11,
        text: ['That final chorus gave me chills.', 'Ese último estribillo me puso la piel de gallina.'],
      },
      {
        id: 'zuri-r3',
        host: 1,
        time: ['14 min ago', 'Hace 14 min'],
        likes: 19,
        text: ['I could hear the whole room on that last note.', 'Escuché a toda la sala en esa última nota.'],
      },
    ],
  },
  {
    id: 'leo-terrace-drop',
    host: 0,
    category: 'backstage',
    tag: ['Backstage', 'Entre bastidores'],
    likes: 96,
    shares: 24,
    time: ['1 hr ago', 'Hace 1 h'],
    text: [
      'Soundcheck is golden at Neon Terrace. Drop a city below and I’ll spin a sunset cut inspired by your skyline.',
      'La prueba de sonido brilla en Neon Terrace. Deja tu ciudad abajo y pincharé un tema al atardecer para ti.',
    ],
    highlight: {
      kind: 'replay',
      eyebrow: ['Next set preview', 'Avance del set'],
      title: ['São Paulo Sunset Crate · 122 BPM', 'Selección São Paulo · 122 BPM'],
      meta: ['Doors open in 45 min · Video room', 'Empieza en 45 min · Sala de video'],
    },
    reactions: { fire: 31, crown: 12, sparkle: 15, music: 26 },
    replies: [
      {
        id: 'leo-r1',
        host: 1,
        time: ['44 min ago', 'Hace 44 min'],
        likes: 12,
        text: ['Lagos checking in — keep it warm and percussive.', 'Lagos presente: mantenlo cálido y con percusión.'],
      },
    ],
  },
  {
    id: 'alba-cafe-stories',
    host: 3,
    category: 'moment',
    tag: ['Late-night note', 'Nota nocturna'],
    likes: 71,
    shares: 15,
    time: ['2 hr ago', 'Hace 2 h'],
    text: [
      'Best plot twist from tonight’s Café Rosa: two strangers realized they moved into the exact same building the same week.',
      'El mejor giro de esta noche en Café Rosa: dos personas descubrieron que se mudaron al mismo edificio la misma semana.',
    ],
    highlight: {
      kind: 'note',
      eyebrow: ['Room quote', 'Cita de la sala'],
      title: ['“Different cities, same elevator key.”', '«Distintas ciudades, la misma llave del ascensor.»'],
      meta: ['Audio room · 980 listeners smiling', 'Sala de audio · 980 oyentes'],
    },
    reactions: { fire: 9, crown: 17, sparkle: 28, music: 8 },
    replies: [
      {
        id: 'alba-r1',
        host: 0,
        time: ['1 hr ago', 'Hace 1 h'],
        likes: 18,
        text: ['Only INDIGO turns a live chat into a neighborhood.', 'Solo INDIGO convierte un chat en vivo en un vecindario.'],
      },
    ],
  },
]
