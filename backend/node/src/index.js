const express = require('express')
const http = require('http')
const cors = require('cors')
require('dotenv').config()

const incidentRoutes = require('./routes/incidents')
const serviceRoutes = require('./routes/services')
const logRoutes = require('./routes/logs')
const websocket = require('./websocket')
const redis = require('./redis')

const app = express()
const server = http.createServer(app)

app.use(cors())
app.use(express.json())

app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/incidents', incidentRoutes)
app.use('/api/services', serviceRoutes)
app.use('/api/logs', logRoutes)

websocket.init(server)

const PORT = process.env.PORT || 3001

async function seedSampleLogs() {
  const logs = await redis.getLogs(1)
  if (logs.length > 0) return

  const sampleLogs = [
    { event: 'incident_created', data: { title: 'SSL certificate expiring soon', severity: 'low' }, timestamp: new Date(Date.now() - 3600000) },
    { event: 'incident_created', data: { title: 'Increased error rate on checkout', severity: 'critical' }, timestamp: new Date(Date.now() - 7200000) },
    { event: 'incident_updated', data: { title: 'Memory leak in worker service', status: 'investigating' }, timestamp: new Date(Date.now() - 10800000) },
    { event: 'service_status', data: { name: 'Email Service', status: 'degraded' }, timestamp: new Date(Date.now() - 14400000) },
    { event: 'incident_created', data: { title: 'Email delivery delays', severity: 'medium' }, timestamp: new Date(Date.now() - 86400000) },
    { event: 'incident_resolved', data: { title: 'Search indexing delay' }, timestamp: new Date(Date.now() - 172800000) },
    { event: 'incident_updated', data: { title: 'Authentication service latency', status: 'resolved' }, timestamp: new Date(Date.now() - 259200000) },
    { event: 'service_status', data: { name: 'Auth Service', status: 'operational' }, timestamp: new Date(Date.now() - 345600000) },
  ]

  for (const log of sampleLogs.reverse()) {
    await redis.publishLog(log)
  }
  console.log('Sample logs seeded')
}

async function start() {
  await redis.connect()
  await seedSampleLogs()
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })
}

start()
