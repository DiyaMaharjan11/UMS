export default function Avatar({ name = 'User' }) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return <div className="h-10 w-10 rounded-full bg-app-panel text-app-text grid place-items-center text-xs font-semibold">{initials}</div>
}
