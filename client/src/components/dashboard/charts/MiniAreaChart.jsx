import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export default function MiniAreaChart({ data, dataKey, color = '#34d399' }) {
  return (
    <ResponsiveContainer width="100%" height={120}>
      <AreaChart data={data} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.8} />
            <stop offset="95%" stopColor={color} stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <XAxis dataKey="week" hide />
        <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
        <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151', color: '#fff' }} formatter={(value) => [value, dataKey]} />
        <Area type="monotone" dataKey={dataKey} stroke={color} fill="url(#areaGradient)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
