import { useEffect, useState, useRef } from 'react'

export default function useWebSocket(url) {
  const [messages, setMessages] = useState([])
  const [connected, setConnected] = useState(false)
  const ws = useRef(null)

  useEffect(() => {
    ws.current = new WebSocket(url)

    ws.current.onopen = () => setConnected(true)
    ws.current.onclose = () => setConnected(false)
    ws.current.onmessage = (e) => {
      const data = JSON.parse(e.data)
      setMessages(prev => [data, ...prev].slice(0, 100))
    }

    return () => ws.current?.close()
  }, [url])

  return { messages, connected }
}
