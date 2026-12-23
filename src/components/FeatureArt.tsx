import type { FeatureArtName } from '../types'
import { useId } from 'react'

interface ArtColors { metal: string; accent: string }

function Microphone({ metal, accent }: ArtColors) {
  const bars = [8, 18, 31, 15, 42, 65, 30, 46, 22, 11, 56, 88, 30, 46, 24, 56, 76, 36, 16, 28, 10]
  return (
    <>
      <g className="art-eq">
        {bars.map((height, i) => (
          <rect
            key={i}
            className="art-eq-bar"
            x={29 + i * 12}
            y={82 - height / 2}
            width="5"
            height={height}
            rx="2.5"
            fill={accent}
            opacity=".7"
            style={{ animationDelay: `${(i % 7) * 0.14}s`, animationDuration: `${0.9 + (i % 5) * 0.18}s` }}
          />
        ))}
      </g>
      <g className="art-mic-float">
        <g transform="rotate(15 150 82)" strokeLinecap="round">
          <path d="M150 104v28m-18 1h36M113 66v9a37 37 0 0 0 74 0v-9" fill="none" stroke={metal} strokeWidth="8" />
          <rect x="125" y="24" width="50" height="75" rx="25" fill={accent} stroke="#eddaff" strokeWidth="2" />
          <path d="M128 49h12m20 0h12m-44 11h12m20 0h12m-44 11h12m20 0h12" stroke="#371456" strokeWidth="5" />
        </g>
      </g>
    </>
  )
}

function GiftBox({ metal, accent }: ArtColors) {
  return (
    <g transform="rotate(-9 150 85)">
      <g className="art-gift-burst" aria-hidden="true">
        <path
          className="art-burst-item art-burst-crown-1"
          d="M142 54l-2-9 5 4 5-6 5 6 5-4-2 9Z"
          fill="#ffd87a"
        />
        <path
          className="art-burst-item art-burst-crown-2"
          d="M128 58l-1.5-6.5 3.5 3 3.5-4.5 3.5 4.5 3.5-3-1.5 6.5Z"
          fill="#ffbe6b"
        />
        <path
          className="art-burst-item art-burst-spark-1"
          d="M168 50l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"
          fill="#fff1b8"
        />
        <path
          className="art-burst-item art-burst-spark-2"
          d="M150 48l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6Z"
          fill="#ffb3da"
        />
        <circle className="art-burst-item art-burst-dot-1" cx="136" cy="54" r="2.6" fill="#fff6d0" />
        <circle className="art-burst-item art-burst-dot-2" cx="164" cy="56" r="2.2" fill="#ffd17e" />
      </g>
      <rect x="104" y="70" width="92" height="64" rx="9" fill={accent} stroke="#dfb6ff" />
      <path d="M105 76h90v14h-90z" fill="#270942" opacity=".45" />
      <rect x="140" y="77" width="20" height="57" fill={metal} />
      <g className="art-gift-lid">
        <path d="M150 60C91 55 115 5 140 36L150 60C210 55 185 5 160 36Z"
          fill="none" stroke={metal} strokeWidth="11" strokeLinejoin="round" />
        <rect x="97" y="56" width="106" height="26" rx="6" fill={accent} stroke="#eed2ff" />
        <rect x="138" y="56" width="24" height="26" fill={metal} />
      </g>
    </g>
  )
}

function Swords({ metal, accent }: ArtColors) {
  return (
    <>
      <g className="art-sword art-sword-right">
        <g transform="rotate(45 150 82)">
          <path d="M150 14l11 17v81h-22V31Z" fill={accent} stroke="#efedff" strokeWidth="2" />
          <path d="M150 16v92h-10V31Z" fill="#fff" opacity=".55" />
          <rect x="144" y="110" width="12" height="33" rx="4" fill={accent} />
          <rect x="125" y="105" width="50" height="10" rx="5" fill={metal} />
          <circle cx="150" cy="143" r="8" fill={metal} />
        </g>
      </g>
      <g className="art-sword art-sword-left">
        <g transform="rotate(-45 150 82)">
          <path d="M150 14l11 17v81h-22V31Z" fill={accent} stroke="#efedff" strokeWidth="2" />
          <path d="M150 16v92h-10V31Z" fill="#fff" opacity=".55" />
          <rect x="144" y="110" width="12" height="33" rx="4" fill={accent} />
          <rect x="125" y="105" width="50" height="10" rx="5" fill={metal} />
          <circle cx="150" cy="143" r="8" fill={metal} />
        </g>
      </g>
      <g className="art-clash-spark" aria-hidden="true">
        <path
          d="M150 62l3.5 15 15 3.5-15 3.5-3.5 15-3.5-15-15-3.5 15-3.5Z"
          fill="#fff5cb"
        />
        <circle cx="150" cy="80.5" r="14" fill="none" stroke="#9be0ff" strokeWidth="2" />
      </g>
    </>
  )
}

const illustrations = { mic: Microphone, gift: GiftBox, battle: Swords }

export default function FeatureArt({ type }: { type: FeatureArtName }) {
  const id = useId()
  const Art = illustrations[type]
  return (
    <svg className={`feature-art-svg feature-art-${type}`} viewBox="0 0 300 165" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'metal'} x2="85%" y2="65%">
          <stop stopColor="#fff9d8" />
          <stop offset=".3" stopColor="#f6b03d" />
          <stop offset=".6" stopColor="#fff2ab" />
          <stop offset="1" stopColor="#c67321" />
        </linearGradient>
        <linearGradient id={id + 'accent'} x2="85%" y2="80%">
          <stop stopColor="#ffddff" />
          <stop offset=".4" stopColor={type === 'battle' ? '#86d7ff' : '#cb79ff'} />
          <stop offset="1" stopColor="#5424bf" />
        </linearGradient>
      </defs>
      <g transform="rotate(-15 150 83)">
        <ellipse cx="150" cy="83" rx="114" ry="43" stroke="currentColor" opacity=".5" fill="none" />
        <circle className="art-orbit-dot" r="3.4" fill="#fff" />
        <circle className="art-orbit-dot art-orbit-dot-alt" r="2.3" fill="#ffe3a2" />
      </g>
      <path className="art-twinkle" fill="#ffe3a2" d="M64 36l3 8 7 2-7 2-3 8-3-8-7-2 7-2ZM234 97l3 10 9 3-9 3-3 10-3-10-9-3 9-3Z" />
      <circle className="art-twinkle-dot" cx="219" cy="34" r="3" fill="#fff" />
      <circle className="art-twinkle-dot alt" cx="89" cy="128" r="2" fill="#ffe3a2" />
      <Art metal={`url(#${id}metal)`} accent={`url(#${id}accent)`} />
    </svg>
  )
}
