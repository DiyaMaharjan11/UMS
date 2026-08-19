export default function Badge({ children, variant = 'primary' }) {
  const styles = {
    primary: 'bg-app-primary/15 text-app-primary',
    warning: 'bg-amber-500/15 text-amber-300',
    danger: 'bg-rose-500/15 text-rose-300',
    neutral: 'bg-app-panel text-app-softText',
  }

  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[variant] || styles.primary}`}>{children}</span>
}
