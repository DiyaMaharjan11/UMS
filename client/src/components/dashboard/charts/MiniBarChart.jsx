import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export default function MiniBarChart({ data, dataKey, color = '#60a5fa' }) {
  return (
    <ResponsiveContainer width="100%" height={120}>
      <BarChart data={data} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
        <XAxis dataKey="semester" hide />
        <YAxis hide />
        <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151', color: '#fff' }} formatter={(value) => [value, dataKey]} />
        <Bar dataKey={dataKey} fill={color} radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
