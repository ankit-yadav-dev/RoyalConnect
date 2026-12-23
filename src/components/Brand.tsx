import type { MouseEventHandler } from 'react'

export default function Brand({ onClick }: { onClick?: MouseEventHandler<HTMLAnchorElement> }) {
  return (
    <a className="brand" href="#home" onClick={onClick}>
      <img src="/indigo-logo.svg" alt="INDIGO" width="204" height="48" />
    </a>
  )
}
