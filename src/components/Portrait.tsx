export default function Portrait({ host }: { host: number }) {
  return <span aria-hidden="true" className="portrait" style={{ backgroundPosition: (host % 2 ? '100%' : '0') + ' ' + (host > 1 ? '100%' : '0') }} />
}
