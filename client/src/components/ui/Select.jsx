export default function Select({ options = [], ...props }) {
  return (
    <select className="w-full rounded-md border border-app-border bg-app-panel px-3 py-2 text-app-text" {...props}>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  )
}
