const { createClient } = require('redis')

const client = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
})

let isConnected = false

client.on('error', err => {
  console.log('Redis error:', err.message)
  isConnected = false
})

client.on('connect', () => {
  console.log('Redis connected')
  isConnected = true
})

async function connect() {
  try {
    await client.connect()
  } catch (err) {
    console.log('Redis connection failed, continuing without Redis:', err.message)
  }
}

async function publishLog(log) {
  if (!isConnected) return
  try {
    await client.lPush('incident_logs', JSON.stringify(log))
    await client.lTrim('incident_logs', 0, 999)
  } catch (err) {
    console.log('Redis write error:', err.message)
  }
}

async function getLogs(count = 100) {
  if (!isConnected) return []
  try {
    const logs = await client.lRange('incident_logs', 0, count - 1)
    return logs.map(l => JSON.parse(l))
  } catch (err) {
    console.log('Redis read error:', err.message)
    return []
  }
}

module.exports = { client, connect, publishLog, getLogs, isConnected: () => isConnected }
