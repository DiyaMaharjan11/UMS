export default function ChartCard({ title = 'Analytics Metric', subtitle, children }) {
  return (
    <section className="app-card p-5 space-y-3">
      <div>
        <h3 className="text-base font-extrabold text-app-text">{title}</h3>
        {subtitle ? <p className="mt-0.5 text-xs text-app-softText">{subtitle}</p> : null}
      </div>
      <div className="min-h-[170px] skeuo-card-recessed p-4 flex items-center justify-center">
        {children ?? <div className="text-xs text-app-softText font-medium">Activity graph metric loaded</div>}
      </div>
    </section>
  )
}
