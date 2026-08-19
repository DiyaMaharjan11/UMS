import Card from '../ui/Card'

export default function DashboardCards({ stats }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((item) => (
        <Card key={item.label} className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm uppercase tracking-[0.18em] text-app-mutedText">{item.label}</p>
              <p className="mt-3 text-3xl font-semibold text-app-text">{item.value}</p>
              {item.subtitle ? <p className="mt-2 text-sm text-app-mutedText">{item.subtitle}</p> : null}
            </div>
            <div className={`h-12 w-12 rounded-3xl ${item.iconBg || 'bg-app-primary/15'} grid place-items-center text-app-primary`}>
              {item.icon}
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}
