import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function Incidents() {
  const [incidents, setIncidents] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState({ severity: '', status: '' })
  const [form, setForm] = useState({ title: '', description: '', severity: 'low' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadIncidents()
  }, [])

  async function loadIncidents() {
    try {
      const res = await fetch('http://localhost:3001/api/incidents')
      const data = await res.json()
      setIncidents(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load incidents:', err)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await fetch('http://localhost:3001/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      setForm({ title: '', description: '', severity: 'low' })
      setShowForm(false)
      loadIncidents()
    } catch (err) {
      console.error('Failed to create incident:', err)
    }
    setLoading(false)
  }

  async function handleDelete(id) {
    if (!confirm('Delete this incident?')) return
    try {
      await fetch(`http://localhost:3001/api/incidents/${id}`, { method: 'DELETE' })
      loadIncidents()
    } catch (err) {
      console.error('Failed to delete incident:', err)
    }
  }

  const filteredIncidents = incidents.filter(inc => {
    if (filter.severity && inc.severity !== filter.severity) return false
    if (filter.status && inc.status !== filter.status) return false
    return true
  })

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Incidents</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : 'New Incident'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mb-6">
          <h3 className="font-semibold mb-4">Create New Incident</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Title</label>
              <input
                type="text"
                value={form.title}
                onChange={e => setForm({...form, title: e.target.value})}
                className="w-full p-2 bg-dark-bg border border-dark-border rounded focus:border-blue-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Description</label>
              <textarea
                value={form.description}
                onChange={e => setForm({...form, description: e.target.value})}
                className="w-full p-2 bg-dark-bg border border-dark-border rounded focus:border-blue-500 outline-none"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Severity</label>
              <select
                value={form.severity}
                onChange={e => setForm({...form, severity: e.target.value})}
                className="w-full p-2 bg-dark-bg border border-dark-border rounded focus:border-blue-500 outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Incident'}
            </button>
          </div>
        </form>
      )}

      <div className="card mb-6">
        <div className="flex gap-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Filter by Severity</label>
            <select
              value={filter.severity}
              onChange={e => setFilter({...filter, severity: e.target.value})}
              className="p-2 bg-dark-bg border border-dark-border rounded"
            >
              <option value="">All</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Filter by Status</label>
            <select
              value={filter.status}
              onChange={e => setFilter({...filter, status: e.target.value})}
              className="p-2 bg-dark-bg border border-dark-border rounded"
            >
              <option value="">All</option>
              <option value="open">Open</option>
              <option value="investigating">Investigating</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {filteredIncidents.length === 0 ? (
          <div className="card text-gray-500">No incidents found</div>
        ) : (
          filteredIncidents.map(inc => (
            <div key={inc.id} className="card flex justify-between items-start">
              <Link href={`/incidents/${inc.id}`} className="flex-1">
                <h3 className="font-semibold hover:text-blue-400">{inc.title}</h3>
                <p className="text-gray-400 text-sm mt-1">{inc.description}</p>
                <p className="text-gray-500 text-xs mt-2">
                  {new Date(inc.created_at).toLocaleString()}
                </p>
              </Link>
              <div className="flex items-center gap-3">
                <span className={`px-2 py-1 rounded text-xs ${
                  inc.status === 'open' ? 'bg-blue-600' :
                  inc.status === 'investigating' ? 'bg-yellow-600' : 'bg-green-600'
                }`}>{inc.status}</span>
                <span className={`px-2 py-1 rounded text-xs ${
                  inc.severity === 'critical' ? 'bg-red-600' :
                  inc.severity === 'high' ? 'bg-orange-600' :
                  inc.severity === 'medium' ? 'bg-yellow-600' : 'bg-green-600'
                }`}>{inc.severity}</span>
                <button
                  onClick={() => handleDelete(inc.id)}
                  className="text-red-400 hover:text-red-300 text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
