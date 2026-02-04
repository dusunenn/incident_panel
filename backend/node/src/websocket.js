const WebSocket = require('ws')

let wss = null
const clients = new Set()

function init(server) {
  wss = new WebSocket.Server({ server })

  wss.on('connection', (ws) => {
    clients.add(ws)
    console.log('Client connected')

    ws.on('close', () => {
      clients.delete(ws)
      console.log('Client disconnected')
    })
  })
}

function broadcast(event, data) {
  const message = JSON.stringify({ event, data })
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message)
    }
  })
}

module.exports = { init, broadcast }
