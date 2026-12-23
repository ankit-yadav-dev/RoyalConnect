export default function SectionPlaceholder({ id, title }: { id: string; title: string }) {
  return (
    <section id={id} className="scroll-mt-4 border-b border-lavender/15 py-5">
      <h2 className="text-lg font-medium text-lavender">{title}</h2>
    </section>
  )
}
