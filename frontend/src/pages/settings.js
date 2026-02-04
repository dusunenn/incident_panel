import { useState } from 'react'

export default function Settings() {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    slackIntegration: false,
    autoResolve: false,
    resolveAfterHours: 24
  })

  function handleChange(key, value) {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  function handleSave() {
    localStorage.setItem('settings', JSON.stringify(settings))
    alert('Settings saved')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      <div className="card space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <div className="font-medium">Email Notifications</div>
            <div className="text-gray-400 text-sm">Receive email alerts for new incidents</div>
          </div>
          <input
            type="checkbox"
            checked={settings.emailNotifications}
            onChange={e => handleChange('emailNotifications', e.target.checked)}
            className="w-5 h-5"
          />
        </div>

        <div className="flex justify-between items-center">
          <div>
            <div className="font-medium">Slack Integration</div>
            <div className="text-gray-400 text-sm">Post incidents to Slack channel</div>
          </div>
          <input
            type="checkbox"
            checked={settings.slackIntegration}
            onChange={e => handleChange('slackIntegration', e.target.checked)}
            className="w-5 h-5"
          />
        </div>

        <div className="flex justify-between items-center">
          <div>
            <div className="font-medium">Auto-resolve Incidents</div>
            <div className="text-gray-400 text-sm">Automatically resolve incidents after specified time</div>
          </div>
          <input
            type="checkbox"
            checked={settings.autoResolve}
            onChange={e => handleChange('autoResolve', e.target.checked)}
            className="w-5 h-5"
          />
        </div>

        {settings.autoResolve && (
          <div className="flex justify-between items-center">
            <div>
              <div className="font-medium">Resolve After (hours)</div>
            </div>
            <input
              type="number"
              value={settings.resolveAfterHours}
              onChange={e => handleChange('resolveAfterHours', parseInt(e.target.value))}
              className="w-24 p-2 bg-dark-bg border border-dark-border rounded"
            />
          </div>
        )}

        <button onClick={handleSave} className="btn-primary">Save Settings</button>
      </div>
    </div>
  )
}
