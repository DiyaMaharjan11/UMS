export default function Card({ children, className = '' }) {
  return (
    <section className={`rounded-3xl border border-app-border bg-app-surfaceAlt p-5 shadow-[0_25px_50px_-40px_rgba(15,23,42,0.85)] ${className}`}>
      {children}
    </section>
  )
}
