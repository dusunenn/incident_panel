import Link from 'next/link'

export default function Sidebar() {
  const links = [
    { href: '/', label: 'Dashboard' },
    { href: '/incidents', label: 'Incidents' },
    { href: '/alerts', label: 'Alerts' },
    { href: '/logs', label: 'Live Logs' },
    { href: '/settings', label: 'Settings' }
  ]

  return (
    <aside className="w-64 bg-dark-card border-r border-dark-border min-h-screen p-4">
      <div className="text-xl font-bold mb-8 text-blue-400">IncidentMgr</div>
      <nav className="space-y-2">
        {links.map(link => (
          <Link
            key={link.href}
            href={link.href}
            className="block px-4 py-2 rounded hover:bg-dark-border transition"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
