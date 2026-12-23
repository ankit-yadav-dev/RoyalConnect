import { useId } from 'react'
import type { Gift } from '../types'

export default function GiftArt({ gift }: { gift: Gift }) {
  const id = useId()
  const metal = 'url(#' + id + ')'
  const shade = 'url(#' + id + '-shade)'
  return <svg className="gift-art" aria-hidden="true" viewBox="0 0 120 120">
    <defs>
      <linearGradient id={id} x2="75%" y2="100%">
        <stop stopColor="#fff" />
        <stop offset=".32" stopColor={gift.color} />
        <stop offset=".56" stopColor="#fff9ed" />
        <stop offset=".72" stopColor={gift.color} />
        <stop offset="1" stopColor={shadeColor[gift.art]} />
      </linearGradient>
      <linearGradient id={id + '-shade'} x2="20%" y2="100%">
        <stop stopColor={gift.color} />
        <stop offset=".7" stopColor={shadeColor[gift.art]} />
        <stop offset="1" stopColor="#32125f" />
      </linearGradient>
    </defs>
    {gift.art === 'crown' && <g>
      <path fill={shade} stroke={metal} strokeWidth="3" d="M17 80 26 32 60 59 94 32 103 80Z"/>
      <path fill={metal} d="M7 36 36 60 60 17 84 60 113 36 101 85Q60 75 19 85Z"/>
      <path fill="#ce741c" d="M7 36 36 60 19 85ZM113 36 84 60 101 85ZM60 17 60 78 36 60Z"/>
      <path fill={metal} stroke="#ffe598" d="M18 88Q60 77 102 88L99 101Q60 92 21 101Z"/>
      <path fill="#7033ca" stroke="#fff1b4" strokeWidth="3" d="M60 44 73 63 60 82 47 63Z"/>
      <path fill="#e6cfff" d="M60 47 60 63 49 63Z"/>
      <path fill="#441687" d="M60 79 60 63 71 63Z"/>
      {[[8,36],[60,17],[112,36],[31,71],[89,71]].map(([cx,cy]) => <circle key={cx} cx={cx} cy={cy} r="5" fill={metal}/>)}
    </g>}
    {gift.art === 'moon' && <g>
      <path fill={shade} stroke={metal} strokeWidth="3" d="M7 46 31 19H89L113 46 60 106Z"/>
      <path fill={metal} d="M7 46 31 19 36 46 60 19 84 46 89 19 113 46 84 46 60 106 36 46Z"/>
      <path fill="#397de5" d="M36 46 60 106 60 46ZM89 19 84 46 60 19Z"/>
      <path fill="#fff" opacity=".65" d="M7 46 36 46 60 106Z"/>
      <path stroke="#fff" strokeWidth="2" d="M7 46H113"/>
    </g>}
    {gift.art === 'star' && <g>
      {Array.from({length: 5}, (_, i) => <g key={i} transform={'rotate(' + i*72 + ' 60 60)'}>
        <path fill={metal} d="M60 5 76 38 60 61 44 38Z"/>
        <path fill={shade} d="M60 5 76 38 60 61Z"/>
      </g>)}
      <ellipse cx="60" cy="63" rx="61" ry="15" transform="rotate(-26 60 63)" fill="none" stroke={metal} strokeWidth="3"/>
      <path fill="white" d="M60 39 64 55 80 60 64 64 60 81 56 64 40 60 56 55Z"/>
    </g>}
    {gift.art === 'rose' && <g>
      {Array.from({length: 3}, (_, layer) => <g key={layer} transform={'translate(60 60) rotate(' + layer*35 + ') scale(' + .67**layer + ')'}>
        {[0,72,144,216,288].map(angle => <path key={angle} transform={'rotate(' + angle + ')'}
          fill={shade} stroke={metal} strokeWidth="2" d="M-31 -14C-52 -58 20 -65 35 -31Q4 -42 -6 11Z"/>)}
      </g>)}
      <path fill={metal} d="M48 60Q57 38 73 57Q58 51 56 68Q64 73 73 61Q65 84 48 60Z"/>
    </g>}
  </svg>
}

const shadeColor = { crown: '#bb5a13', rose: '#cb1753', moon: '#2458cc', star: '#7725cc' }
