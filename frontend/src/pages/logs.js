import { useState, useEffect, useRef } from 'react'

export default function Logs() {
  const [logs, setLogs] = useState([])
  const [connected, setConnected] = useState(false)
  const ws = useRef(null)

  useEffect(() => {
    fetch('http://localhost:3001/api/logs')
      .then(res => res.json())
      .then(data => setLogs(data))
      .catch(console.error)

    ws.current = new WebSocket('ws://localhost:3001')

    ws.current.onopen = () => setConnected(true)
    ws.current.onclose = () => setConnected(false)
    ws.current.onmessage = (e) => {
      const msg = JSON.parse(e.data)
      setLogs(prev => [msg, ...prev].slice(0, 100))
    }

    return () => ws.current?.close()
  }, [])

  function getEventColor(event) {
    if (event?.includes('created')) return 'text-green-400'
    if (event?.includes('updated')) return 'text-yellow-400'
    if (event?.includes('deleted')) return 'text-red-400'
    return 'text-blue-400'
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Live Logs</h1>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm text-gray-400">
            {connected ? 'Live' : 'Disconnected'}
          </span>
        </div>
      </div>

      <div className="card font-mono text-sm max-h-[600px] overflow-auto">
        {logs.length === 0 ? (
          <p className="text-gray-500">No logs yet. Create an incident to see activity.</p>
        ) : (
          <table className="w-full">
            <thead className="text-left text-gray-400 border-b border-dark-border">
              <tr>
                <th className="pb-2 w-40">Time</th>
                <th className="pb-2 w-32">Event</th>
                <th className="pb-2">Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log, i) => (
                <tr key={i} className="border-b border-dark-border/50">
                  <td className="py-2 text-gray-500">
                    {log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : '-'}
                  </td>
                  <td className={`py-2 ${getEventColor(log.event)}`}>
                    {log.event || '-'}
                  </td>
                  <td className="py-2 text-gray-300 truncate max-w-md">
                    {log.data?.title || log.data?.name || JSON.stringify(log.data).slice(0, 60)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
