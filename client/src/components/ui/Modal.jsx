export default function Modal({ open, title, children }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 bg-black/50 grid place-items-center p-4">
      <div className="w-full max-w-md rounded-lg bg-app-surfaceAlt border border-app-border p-4">
        <h3 className="text-app-text font-semibold mb-3">{title}</h3>
        {children}
      </div>
    </div>
  )
}
