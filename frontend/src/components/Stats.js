export default function Stats({ incidents }) {
  const total = incidents.length
  const open = incidents.filter(i => i.status === 'open').length
  const critical = incidents.filter(i => i.severity === 'critical').length
  const resolved = incidents.filter(i => i.status === 'resolved').length

  const stats = [
    { label: 'Total', value: total, color: 'bg-blue-600' },
    { label: 'Open', value: open, color: 'bg-yellow-600' },
    { label: 'Critical', value: critical, color: 'bg-red-600' },
    { label: 'Resolved', value: resolved, color: 'bg-green-600' }
  ]

  return (
    <div className="grid grid-cols-4 gap-4 mb-8">
      {stats.map(stat => (
        <div key={stat.label} className="card">
          <div className={`w-2 h-2 rounded-full ${stat.color} mb-2`} />
          <div className="text-2xl font-bold">{stat.value}</div>
          <div className="text-gray-400 text-sm">{stat.label}</div>
        </div>
      ))}
    </div>
  )
}
