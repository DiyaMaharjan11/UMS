export default function RecentActivity({ items = [] }) {
  return (
    <section className="app-card p-5 space-y-3">
      <h3 className="text-base font-extrabold text-app-text">Recent Portal Activity</h3>
      <ul className="space-y-2 text-xs">
        {items.length ? (
          items.map((item, idx) => (
            <li key={idx} className="p-2.5 rounded-xl bg-app-panel/20 border border-white/5 text-app-softText font-medium flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-app-accent" />
              {item}
            </li>
          ))
        ) : (
          <li className="text-app-softText italic">No recent activity logged.</li>
        )}
      </ul>
    </section>
  )
}
