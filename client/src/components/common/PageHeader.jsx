export default function PageHeader({ title, subtitle }) {
  return (
    <div className="mb-6 app-card p-6 border-b border-white/10">
      <h2 className="text-2xl font-extrabold text-app-text tracking-tight">{title}</h2>
      {subtitle ? <p className="mt-1.5 text-xs font-medium text-app-softText max-w-3xl leading-relaxed">{subtitle}</p> : null}
    </div>
  )
}
