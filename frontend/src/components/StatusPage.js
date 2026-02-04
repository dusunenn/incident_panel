const statusColors = {
  operational: 'bg-green-500',
  degraded: 'bg-yellow-500',
  partial_outage: 'bg-orange-500',
  major_outage: 'bg-red-500'
}

const statusLabels = {
  operational: 'Operational',
  degraded: 'Degraded Performance',
  partial_outage: 'Partial Outage',
  major_outage: 'Major Outage'
}

export default function StatusPage({ services }) {
  const allOperational = services.every(s => s.status === 'operational')

  return (
    <div>
      <div className={`card mb-6 ${allOperational ? 'border-green-500' : 'border-red-500'}`}>
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${allOperational ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-lg font-semibold">
            {allOperational ? 'All Systems Operational' : 'System Issues Detected'}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {services.map(service => (
          <div key={service.id} className="card flex justify-between items-center">
            <div>
              <div className="font-medium">{service.name}</div>
              <div className="text-gray-400 text-sm">{service.description}</div>
            </div>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${statusColors[service.status]}`} />
              <span className="text-sm">{statusLabels[service.status]}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
