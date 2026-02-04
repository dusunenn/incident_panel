import { useState, useEffect } from 'react'

export default function Alerts() {
  const [alerts, setAlerts] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ message: '', level: 'info' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadAlerts()
    const interval = setInterval(loadAlerts, 5000)
    return () => clearInterval(interval)
  }, [])

  async function loadAlerts() {
    try {
      const res = await fetch('http://localhost:3002/api/alerts')
      const data = await res.json()
      setAlerts(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load alerts:', err)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await fetch('http://localhost:3002/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      setForm({ message: '', level: 'info' })
      setShowForm(false)
      loadAlerts()
    } catch (err) {
      console.error('Failed to create alert:', err)
    }
    setLoading(false)
  }

  async function handleDelete(id) {
    try {
      await fetch(`http://localhost:3002/api/alerts/${id}`, { method: 'DELETE' })
      loadAlerts()
    } catch (err) {
      console.error('Failed to delete alert:', err)
    }
  }

  function getLevelStyle(level) {
    switch (level) {
      case 'critical': return 'bg-red-600 border-red-500'
      case 'warning': return 'bg-yellow-600 border-yellow-500'
      case 'error': return 'bg-orange-600 border-orange-500'
      default: return 'bg-blue-600 border-blue-500'
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Alerts</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : 'New Alert'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mb-6">
          <h3 className="font-semibold mb-4">Create Alert</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Message</label>
              <input
                type="text"
                value={form.message}
                onChange={e => setForm({...form, message: e.target.value})}
                className="w-full p-2 bg-dark-bg border border-dark-border rounded focus:border-blue-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Level</label>
              <select
                value={form.level}
                onChange={e => setForm({...form, level: e.target.value})}
                className="w-full p-2 bg-dark-bg border border-dark-border rounded"
              >
                <option value="info">Info</option>
                <option value="warning">Warning</option>
                <option value="error">Error</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Alert'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {alerts.length === 0 ? (
          <div className="card text-gray-400">No alerts</div>
        ) : (
          alerts.map(alert => (
            <div key={alert.id} className={`card border-l-4 ${getLevelStyle(alert.level)}`}>
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium">{alert.message}</div>
                  <div className="text-gray-400 text-sm mt-1">
                    {new Date(alert.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-1 rounded text-xs ${
                    alert.level === 'critical' ? 'bg-red-600' :
                    alert.level === 'warning' ? 'bg-yellow-600' :
                    alert.level === 'error' ? 'bg-orange-600' : 'bg-blue-600'
                  }`}>{alert.level}</span>
                  <button
                    onClick={() => handleDelete(alert.id)}
                    className="text-gray-400 hover:text-red-400"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
