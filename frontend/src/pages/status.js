import { useState, useEffect, useRef } from 'react'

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

export default function Status() {
  const [services, setServices] = useState([])
  const [incidents, setIncidents] = useState([])
  const ws = useRef(null)

  useEffect(() => {
    loadData()

    ws.current = new WebSocket('ws://localhost:3001')
    ws.current.onmessage = () => loadData()

    return () => ws.current?.close()
  }, [])

  async function loadData() {
    try {
      const [svcRes, incRes] = await Promise.all([
        fetch('http://localhost:3001/api/services'),
        fetch('http://localhost:3001/api/incidents')
      ])
      const svcData = await svcRes.json()
      const incData = await incRes.json()
      setServices(Array.isArray(svcData) ? svcData : [])
      setIncidents(Array.isArray(incData) ? incData.filter(i => i.status !== 'resolved').slice(0, 5) : [])
    } catch (err) {
      console.error('Failed to load data:', err)
    }
  }

  async function updateStatus(id, status) {
    try {
      await fetch(`http://localhost:3001/api/services/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })
      loadData()
    } catch (err) {
      console.error('Failed to update status:', err)
    }
  }

  const allOperational = services.every(s => s.status === 'operational')

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">System Status</h1>

      <div className={`card mb-6 border-l-4 ${allOperational ? 'border-green-500' : 'border-red-500'}`}>
        <div className="flex items-center gap-3">
          <div className={`w-4 h-4 rounded-full ${allOperational ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-xl font-semibold">
            {allOperational ? 'All Systems Operational' : 'Some Systems Experiencing Issues'}
          </span>
        </div>
        <p className="text-gray-400 mt-2">
          Last updated: {new Date().toLocaleString()}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <h2 className="text-lg font-semibold mb-4">Services</h2>
          <div className="space-y-3">
            {services.map(service => (
              <div key={service.id} className="card">
                <div className="flex justify-between items-center mb-2">
                  <div className="font-medium">{service.name}</div>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${statusColors[service.status]}`} />
                    <span className="text-sm">{statusLabels[service.status]}</span>
                  </div>
                </div>
                <p className="text-gray-400 text-sm mb-3">{service.description}</p>
                <div className="flex gap-2">
                  {['operational', 'degraded', 'partial_outage', 'major_outage'].map(status => (
                    <button
                      key={status}
                      onClick={() => updateStatus(service.id, status)}
                      className={`px-2 py-1 rounded text-xs ${
                        service.status === status
                          ? statusColors[status] + ' text-white'
                          : 'bg-dark-border hover:bg-dark-border/80'
                      }`}
                    >
                      {statusLabels[status].split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {services.length === 0 && (
              <div className="card text-gray-500">No services configured</div>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-4">Active Incidents</h2>
          <div className="space-y-3">
            {incidents.length === 0 ? (
              <div className="card text-gray-500">No active incidents</div>
            ) : (
              incidents.map(inc => (
                <div key={inc.id} className="card border-l-4 border-yellow-500">
                  <div className="font-medium">{inc.title}</div>
                  <p className="text-gray-400 text-sm mt-1">{inc.description}</p>
                  <div className="flex gap-2 mt-2">
                    <span className={`px-2 py-1 rounded text-xs ${
                      inc.severity === 'critical' ? 'bg-red-600' :
                      inc.severity === 'high' ? 'bg-orange-600' : 'bg-yellow-600'
                    }`}>{inc.severity}</span>
                    <span className="px-2 py-1 rounded text-xs bg-blue-600">{inc.status}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
