import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'

export default function IncidentDetail() {
  const router = useRouter()
  const { id } = router.query
  const [incident, setIncident] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return

    fetch(`http://localhost:3001/api/incidents/${id}`)
      .then(res => res.json())
      .then(data => {
        setIncident(data)
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
      })
  }, [id])

  async function updateStatus(status) {
    await fetch(`http://localhost:3001/api/incidents/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...incident, status })
    })
    setIncident(prev => ({ ...prev, status }))
  }

  if (loading) return <div>Loading...</div>
  if (!incident) return <div>Incident not found</div>

  return (
    <div>
      <button onClick={() => router.back()} className="text-gray-400 mb-4">
        ← Back
      </button>

      <div className="card">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-2xl font-bold">{incident.title}</h1>
          <span className={`px-3 py-1 rounded ${
            incident.severity === 'critical' ? 'bg-red-600' :
            incident.severity === 'high' ? 'bg-orange-600' :
            incident.severity === 'medium' ? 'bg-yellow-600' : 'bg-green-600'
          }`}>{incident.severity}</span>
        </div>

        <p className="text-gray-300 mb-6">{incident.description}</p>

        <div className="flex gap-4 mb-6">
          <div>
            <span className="text-gray-400">Status:</span>
            <span className="ml-2">{incident.status}</span>
          </div>
          <div>
            <span className="text-gray-400">Created:</span>
            <span className="ml-2">{new Date(incident.created_at).toLocaleString()}</span>
          </div>
        </div>

        <div className="flex gap-2">
          {incident.status !== 'resolved' && (
            <button onClick={() => updateStatus('resolved')} className="btn-primary">
              Mark Resolved
            </button>
          )}
          {incident.status !== 'investigating' && (
            <button onClick={() => updateStatus('investigating')} className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded">
              Mark Investigating
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
