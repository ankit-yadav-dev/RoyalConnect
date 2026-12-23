import type { Language } from '../types'

type IconName = 'crown' | 'camera' | 'gem' | 'battle'
type Point = { x: number; y: number }
type Landmark = { icon: IconName } & Record<Language, string>
type NetworkNode = Point & {
  baseX: number
  baseY: number
  color: string
  phase: number
  shiftX: number
  shiftY: number
  proximity: number
  destination?: NetworkNode
} & (Landmark | { icon?: never })

function makeNode(baseX: number, baseY: number, color: string, index: number) {
  return { baseX, baseY, color, x: baseX, y: baseY, phase: index * 2.4, shiftX: 0, shiftY: 0, proximity: 0 }
}

const palette = ['#9172ff', '#c8b5ff', '#ffda87']

// Fixed landmarks keep the active parts of the network clear of the phone and title.
const landmarks: (Landmark & Point & { color: number })[] = [
  { x: .505, y: .14, icon: 'crown', color: 2, en: 'Creator Live', es: 'En directo', hi: 'Creator Live' },
  { x: .931, y: .29, icon: 'camera', color: 1, en: 'New Connection', es: 'Nueva conexión', hi: 'नया कनेक्शन' },
  { x: .912, y: .775, icon: 'gem', color: 2, en: 'Gift Sent', es: 'Regalo enviado', hi: 'गिफ्ट भेजा' },
  { x: .494, y: .835, icon: 'battle', color: 1, en: 'PK Battle', es: 'Batalla PK', hi: 'PK Battle' },
]
const mobilePositions: [number, number][] = [[.17, .64], [.87, .61], [.84, .87], [.125, .91]]

function drawLine(ctx: CanvasRenderingContext2D, a: Point, b: Point, opacity: number, color: string) {
  ctx.globalAlpha = opacity
  ctx.strokeStyle = color
  ctx.beginPath()
  ctx.moveTo(a.x, a.y)
  ctx.lineTo(b.x, b.y)
  ctx.stroke()
}

function drawNode(
  ctx: CanvasRenderingContext2D, node: NetworkNode, icons: Record<IconName, Path2D>,
  time: number, compact: boolean, language: Language,
) {
  const { x, y, icon, color, proximity, phase } = node
  const pulse = .5 + .5 * Math.sin(time * 1.45 + phase)
  const radius = icon ? (compact ? 11 : 15) : 1.6 + pulse + proximity * 1.4
  ctx.save()
  ctx.translate(x, y)
  ctx.globalAlpha = icon ? .85 : .52 + pulse * .22 + proximity * .25
  ctx.fillStyle = icon ? '#191342' : color
  ctx.shadowColor = color
  ctx.shadowBlur = icon ? 10 : 6 + proximity * 6
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 0
  if (icon) {
    ctx.strokeStyle = color
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.save()
    if (compact) ctx.scale(.78, .78)
    ctx.lineWidth = 1.5
    ctx.stroke(icons[icon])
    ctx.restore()
    if (!compact) {
      ctx.globalAlpha = .38 + .36 * pulse + .22 * proximity
      ctx.fillStyle = color
      ctx.fillText(node[language], 0, radius + 17)
    }
  }
  ctx.restore()
}

export function startNetwork(canvas: HTMLCanvasElement, language: Language) {
  const context = canvas.getContext('2d')
  const parent = canvas.parentElement
  if (!context || !parent) return
  const ctx = context
  const hero = parent
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const stacked = matchMedia('(width < 50rem)')
  const touch = matchMedia('(pointer: coarse)')
  const icons = {
    crown: new Path2D('M-7 -4L-3 0 0 -6 3 0 7 -4 5 4H-5Z M-5 7H5'),
    camera: new Path2D('M-7 -4H2V5H-7Z M2 -1L7 -4V5L2 2'),
    gem: new Path2D('M-7 -2L-4 -6H4L7 -2 0 6Z M-7 -2H7 M-3 -2L0 6 3 -2'),
    battle: new Path2D('M-6 -6L6 6 M-6 6L6 -6 M-6 -6V-3 M6 -6V-3 M-6 2L-2 6 M2 6L6 2'),
  }
  let width: number, height: number, reach: number
  let compact: boolean
  let nodes: NetworkNode[] = [], particles: NetworkNode[] = []
  let visible = false
  let frame = 0
  let previous = 0
  let time = 0
  let pointer: Point | null = null

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    compact = stacked.matches || touch.matches
    const scale = Math.min(devicePixelRatio, compact ? 1 : 1.5, Math.sqrt(2500000 / (width * height)))
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    ctx.lineJoin = ctx.lineCap = 'round'
    ctx.textAlign = 'center'
    ctx.font = language === 'hi'
      ? '500 12px "Outfit Variable", "Noto Sans Devanagari", sans-serif'
      : '500 12px "Outfit Variable", sans-serif'
    pointer = null
    nodes = landmarks.map((item, i) => {
      let [u, v] = stacked.matches ? mobilePositions[i] : [item.x, item.y]
      if (!stacked.matches && width < 1150) {
        if (item.icon === 'camera') { u = .91; v = .075 }
        if (item.icon === 'battle') { u = .535; v = .86 }
      }
      return { ...item, ...makeNode(u * width, v * height, palette[item.color], i) }
    })
    // Scatter one node per cell, using a repeatable sequence across resizes.
    const cols = compact ? 4 : Math.min(14, Math.ceil(width / 115))
    const rows = 6
    reach = Math.min(225, 1.62 * Math.max(width / cols, height / rows))
    for (let i = 0; i < cols * rows; i++) {
      const baseX = (i % cols + .5 + .35 * Math.sin(i * 47)) * width / cols
      const baseY = (Math.floor(i / cols) + .5 + .35 * Math.cos(i * 73)) * height / rows
      if (nodes.some(n => Math.hypot(baseX - n.baseX, baseY - n.baseY) < 48)) continue
      nodes.push(makeNode(baseX, baseY, palette[i % 7 === 0 ? 2 : i % 2], nodes.length))
    }
    const candidates = nodes.slice(landmarks.length)
    for (const start of nodes.slice(0, landmarks.length)) {
      const distance = (n: NetworkNode) => Math.hypot(n.baseX - start.baseX, n.baseY - start.baseY)
      if (candidates.length) start.destination = candidates.reduce((best,n) => distance(n) < distance(best) ? n : best)
    }
    particles = nodes.slice(0, compact ? 10 : 36)
    render()
  }

  function render() {
    ctx.clearRect(0, 0, width, height)
    for (const n of nodes) {
      const distance = pointer ? Math.hypot(pointer.x - n.baseX, pointer.y - n.baseY) : Infinity
      const near = Math.max(0, 1 - distance / 255)
      n.proximity += (near - n.proximity) * .16
      const drift = compact || n.icon ? 5 : 10
      n.x = n.baseX + drift * Math.sin(time * .34 + n.phase)
      n.y = n.baseY + drift * Math.cos(time * .43 + n.phase)
      const pull = near * .27
      n.shiftX += ((pointer ? (pointer.x - n.baseX) * pull : 0) - n.shiftX) * .16
      n.shiftY += ((pointer ? (pointer.y - n.baseY) * pull : 0) - n.shiftY) * .16
      n.x += n.shiftX
      n.y += n.shiftY
    }
    ctx.lineWidth = .9
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i]
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j]
        const near = Math.min(a.proximity,b.proximity)
        const limit = reach + near * 205
        const dx = a.x - b.x
        const dy = a.y - b.y
        const d2 = dx * dx + dy * dy
        if (d2 >= limit * limit) continue
        const strength = (1 - d2 / (limit * limit)) * (.29 + .09 * Math.sin(time + i + j) + near * .65)
        drawLine(ctx, a, b, Math.min(1, strength), palette[1])
        if (near > .1) drawLine(ctx, a, b, (near - .1) * strength, palette[2])
      }
    }
    for (const p of particles) {
      ctx.fillStyle = p.color
      ctx.globalAlpha = .3 + .25 * Math.sin(time + p.phase)
      ctx.fillRect(p.baseX + 35 * Math.cos(p.phase), (p.baseY + height - time * 5 % height + 44) % height, 1.6, 1.6)
    }
    for (const node of nodes) drawNode(ctx, node, icons, time, compact, language)
    if (!reduced.matches) {
      const progress = time % 7 / 2.4
      if (progress < 1) {
        const start = nodes[Math.floor(time / 7) % landmarks.length]
        const end = start?.destination
        if (!end) return
        drawLine(ctx, start, end, .38 * Math.sin(progress * Math.PI), palette[2])
        ctx.save()
        ctx.translate(start.x + (end.x-start.x)*progress, start.y + (end.y-start.y)*progress)
        ctx.scale(.8,.8)
        ctx.globalAlpha = Math.sin(progress * Math.PI)
        ctx.shadowColor = ctx.fillStyle = palette[2]
        ctx.shadowBlur = 9
        ctx.fill(icons.gem)
        ctx.restore()
      }
    }
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const elapsed = now - previous
    if (elapsed < (compact ? 49 : 32)) return
    time += Math.min(elapsed, 80) / 1000
    previous = now
    render()
  }

  function sync() {
    cancelAnimationFrame(frame)
    if (!visible || document.hidden) return
    if (reduced.matches) {
      pointer = null
      resize()
      return
    }
    previous = performance.now()
    frame = requestAnimationFrame(tick)
  }

  function move(event: PointerEvent) {
    if (compact || reduced.matches || event.pointerType !== 'mouse') return
    const rect = canvas.getBoundingClientRect()
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }
  function leave() { pointer = null }
  const bounds = new ResizeObserver(resize)
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  resize()
  bounds.observe(hero)
  visibility.observe(hero)
  hero.addEventListener('pointermove', move, { passive: true })
  hero.addEventListener('pointerleave', leave)
  reduced.addEventListener('change', sync)
  touch.addEventListener('change', resize)
  document.addEventListener('visibilitychange', sync)
  return () => {
    cancelAnimationFrame(frame)
    bounds.disconnect()
    visibility.disconnect()
    hero.removeEventListener('pointermove', move)
    hero.removeEventListener('pointerleave', leave)
    reduced.removeEventListener('change', sync)
    touch.removeEventListener('change', resize)
    document.removeEventListener('visibilitychange', sync)
  }
}
