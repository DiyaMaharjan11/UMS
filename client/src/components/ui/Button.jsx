export default function Button({ children, className = '', ...props }) {
  return (
    <button
      className={`rounded-md bg-emerald-500 text-black font-medium px-4 py-2 hover:bg-emerald-400 ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
