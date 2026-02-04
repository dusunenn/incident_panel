import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Stats from '../components/Stats'
import IncidentChart from '../components/IncidentChart'
import SeverityChart from '../components/SeverityChart'

export default function Home() {
  const [incidents, setIncidents] = useState([])
  const [services, setServices] = useState([])
  const [chartData, setChartData] = useState([])
  const ws = useRef(null)

  useEffect(() => {
    loadData()

    ws.current = new WebSocket('ws://localhost:3001')
    ws.current.onmessage = (e) => {
      const msg = JSON.parse(e.data)
      if (msg.event?.includes('incident') || msg.event?.includes('service')) {
        loadData()
      }
    }

    return () => ws.current?.close()
  }, [])

  async function loadData() {
    try {
      const [incRes, svcRes] = await Promise.all([
        fetch('http://localhost:3001/api/incidents'),
        fetch('http://localhost:3001/api/services')
      ])
      const incData = await incRes.json()
      const svcData = await svcRes.json()

      setIncidents(Array.isArray(incData) ? incData : [])
      setServices(Array.isArray(svcData) ? svcData : [])

      const last7Days = []
      for (let i = 6; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        const dateStr = date.toISOString().split('T')[0]
        const count = (incData || []).filter(inc =>
          inc.created_at?.split('T')[0] === dateStr
        ).length
        last7Days.push({ date: dateStr.slice(5), count })
      }
      setChartData(last7Days)
    } catch (err) {
      console.error('Failed to load data:', err)
    }
  }

  const recentIncidents = incidents.slice(0, 5)
  const hasIssues = services.some(s => s.status !== 'operational')

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className={`flex items-center gap-2 px-3 py-1 rounded ${hasIssues ? 'bg-red-600/20' : 'bg-green-600/20'}`}>
          <div className={`w-2 h-2 rounded-full ${hasIssues ? 'bg-red-500' : 'bg-green-500'}`} />
          <span className="text-sm">{hasIssues ? 'Issues Detected' : 'All Systems Operational'}</span>
        </div>
      </div>

      <Stats incidents={incidents} />

      <div className="grid grid-cols-3 gap-6 mb-6">
        <div className="col-span-2">
          <IncidentChart data={chartData} />
        </div>
        <SeverityChart incidents={incidents} />
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Recent Incidents</h2>
            <Link href="/incidents" className="text-blue-400 text-sm hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {recentIncidents.map(inc => (
              <Link
                key={inc.id}
                href={`/incidents/${inc.id}`}
                className="flex justify-between items-center py-2 border-b border-dark-border hover:bg-dark-border/50 transition px-2 -mx-2 rounded"
              >
                <div>
                  <span className="font-medium">{inc.title}</span>
                  <span className="text-gray-500 text-sm ml-2">
                    {new Date(inc.created_at).toLocaleString()}
                  </span>
                </div>
                <span className={`px-2 py-1 rounded text-xs ${
                  inc.severity === 'critical' ? 'bg-red-600' :
                  inc.severity === 'high' ? 'bg-orange-600' :
                  inc.severity === 'medium' ? 'bg-yellow-600' : 'bg-green-600'
                }`}>{inc.severity}</span>
              </Link>
            ))}
            {recentIncidents.length === 0 && (
              <p className="text-gray-500">No incidents yet</p>
            )}
          </div>
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Service Status</h2>
            <Link href="/status" className="text-blue-400 text-sm hover:underline">
              Status Page
            </Link>
          </div>
          <div className="space-y-3">
            {services.map(svc => (
              <div key={svc.id} className="flex justify-between items-center py-2 border-b border-dark-border">
                <span>{svc.name}</span>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${
                    svc.status === 'operational' ? 'bg-green-500' :
                    svc.status === 'degraded' ? 'bg-yellow-500' :
                    svc.status === 'partial_outage' ? 'bg-orange-500' : 'bg-red-500'
                  }`} />
                  <span className="text-sm text-gray-400">{svc.status}</span>
                </div>
              </div>
            ))}
            {services.length === 0 && (
              <p className="text-gray-500">No services configured</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
