import type { Localized, ChatMessage, LiveRoom, Language } from '../types'
import { gifts } from './catalog'

const comments: Localized[][] = [
  [
    ['That bass drop!', '¡Ese bajo!'],
    ['This feels like summer ☀️', 'Esto suena a verano ☀️'],
    ['More Brazilian house please', 'Más house brasileño, por favor'],
    ['Dancing in my kitchen', 'Bailando en mi cocina'],
  ],
  [
    ['My dad played this on vinyl', 'Mi papá ponía este vinilo'],
    ['That chorus takes me back', 'Ese estribillo me trae recuerdos'],
    ['What was your first record?', '¿Cuál fue tu primer disco?'],
    ['Sunday mornings at home 💜', 'Domingos en casa 💜'],
  ],
  [
    ['Love that guitar tone', 'Me encanta esa guitarra'],
    ['How do you loop that?', '¿Cómo haces ese bucle?'],
    ['Can we get another cover?', '¿Otra versión, por favor?'],
    ['That last chord ✨', 'Ese último acorde ✨'],
  ],
  [
    ['My first stop was the bakery', 'Mi primera parada fue la panadería'],
    ['I took the wrong train too!', '¡También me equivoqué de tren!'],
    ['Tell us how you met your friends', '¿Cómo conociste a tus amigos?'],
    ['I miss Madrid 💜', 'Extraño Madrid 💜'],
  ],
]

const names = ['Nova', 'Kai', 'Luna', 'Zoe', 'Ari', 'Sam', 'Noa', 'Maya']
const shared: Localized[] = [
  ['Hello from Lisbon!', '¡Hola desde Lisboa!'],
  ['First time here 👋', 'Primera vez aquí 👋'],
  ['Back for another session!', '¡De vuelta para otra sesión!'],
  ['Love this room', 'Me encanta esta sala'],
]

export function sampleMessage(host: number, index: number): ChatMessage {
  const name = names[(index + host * 3) % names.length]
  const cycle = Math.floor(index / 3)
  if (index % 3 === 2) return { name, gift: gifts[(cycle + host) % gifts.length] }
  const lines = index % 3 === 0 ? shared : comments[host]
  return { name, text: lines[cycle % lines.length] }
}

const changes = [0, 4, 7, 5, 12, 14, 9, 6, 3, -1]
export function viewerCount(room: LiveRoom, step: number, language: Language) {
  const delta = changes[step % changes.length] * (room.host % 2 ? -1 : 1)
  return (room.viewers + delta).toLocaleString(language)
}
