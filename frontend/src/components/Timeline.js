export default function Timeline({ events }) {
  return (
    <div className="space-y-4">
      {events.map((event, i) => (
        <div key={i} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className={`w-3 h-3 rounded-full ${
              event.type === 'created' ? 'bg-blue-500' :
              event.type === 'updated' ? 'bg-yellow-500' :
              event.type === 'resolved' ? 'bg-green-500' : 'bg-gray-500'
            }`} />
            {i < events.length - 1 && <div className="w-0.5 h-full bg-dark-border mt-1" />}
          </div>
          <div className="pb-4">
            <div className="font-medium">{event.title}</div>
            <div className="text-gray-400 text-sm">{event.description}</div>
            <div className="text-gray-500 text-xs mt-1">
              {new Date(event.timestamp).toLocaleString()}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
