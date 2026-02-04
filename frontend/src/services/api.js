const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
const GO_API_URL = process.env.NEXT_PUBLIC_GO_API_URL || 'http://localhost:3002'

async function request(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  if (res.status === 204) return null
  return res.json()
}

export const incidents = {
  getAll: () => request(`${API_URL}/api/incidents`),
  getById: (id) => request(`${API_URL}/api/incidents/${id}`),
  create: (data) => request(`${API_URL}/api/incidents`, { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`${API_URL}/api/incidents/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`${API_URL}/api/incidents/${id}`, { method: 'DELETE' })
}

export const services = {
  getAll: () => request(`${API_URL}/api/services`),
  updateStatus: (id, status) => request(`${API_URL}/api/services/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
}

export const alerts = {
  getAll: () => request(`${GO_API_URL}/api/alerts`),
  create: (data) => request(`${GO_API_URL}/api/alerts`, { method: 'POST', body: JSON.stringify(data) })
}
