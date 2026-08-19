import { NavLink as RouterNavLink } from 'react-router-dom'

export default function Sidebar({ links }) {
  return (
    <aside className="w-72 min-w-[18rem] bg-app-surface/90 border-r border-app-border px-4 py-5 text-app-softText hidden lg:block shadow-skeuoOut">
      <div className="mb-6 px-1">
        <div className="app-card p-4 space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-app-primary">Navigation</p>
          <h2 className="text-base font-extrabold text-app-text">University Portal</h2>
        </div>
      </div>
      <nav className="space-y-2">
        {links.map((link) => (
          <RouterNavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `block rounded-xl px-4 py-3 text-xs font-bold transition-all ${
                isActive
                  ? 'bg-app-panel border border-app-primary/40 text-app-primary shadow-skeuoIn'
                  : 'text-app-softText hover:text-app-text hover:bg-app-panel/40 border border-transparent'
              }`
            }
          >
            {link.label}
          </RouterNavLink>
        ))}
      </nav>
    </aside>
  )
}
