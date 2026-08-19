export default function StatsCard({ label, value, subtitle, icon }) {
  return (
    <article className="app-card p-5 space-y-2 hover:-translate-y-0.5 transition duration-200">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-app-softText">{label}</p>
          <p className="mt-2 text-3xl font-extrabold text-app-text">{value}</p>
          {subtitle ? <p className="mt-1 text-xs text-app-softText">{subtitle}</p> : null}
        </div>
        {icon ? (
          <div className="w-10 h-10 rounded-2xl bg-app-accent/20 text-app-accent grid place-items-center font-bold text-lg shadow-skeuoIn">
            {icon}
          </div>
        ) : null}
      </div>
    </article>
  )
}
