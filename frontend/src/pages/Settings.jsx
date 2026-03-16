import { useState, useEffect } from 'react'
import { Save, AlertCircle, CheckCircle, Sliders, Bell, Shield, Database } from 'lucide-react'
import { saveSettings, getSettings } from '../api/api'

export default function Settings() {
  const [settings, setSettings] = useState({
    exactMatchThreshold: 95,
    semanticHighThreshold: 70,
    semanticLowThreshold: 40,
    enableNotifications: true,
    autoAnalyze: true,
    enableCache: true,
    maxFileSize: 10,
    language: 'en',
    reportFormat: 'pdf'
  })

  const [saved, setSaved] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Load saved local prefs
    const local = localStorage.getItem('plagiarism_settings')
    if (local) {
      try { setSettings(JSON.parse(local)) } catch {}
    }
    // Load thresholds from backend
    getSettings()
      .then(data => setSettings(prev => ({ ...prev, ...data })))
      .catch(() => {}) // backend may not be running
  }, [])

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }))
    setSaved(false)
    setError(null)
  }

  const handleSave = async () => {
    try {
      setError(null)
      // Persist thresholds to backend
      await saveSettings({
        exactMatchThreshold: settings.exactMatchThreshold,
        semanticHighThreshold: settings.semanticHighThreshold,
        semanticLowThreshold: settings.semanticLowThreshold,
      })
      // Save all prefs locally
      localStorage.setItem('plagiarism_settings', JSON.stringify(settings))
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      // Fall back to local-only save
      localStorage.setItem('plagiarism_settings', JSON.stringify(settings))
      setError('Backend unavailable — settings saved locally only.')
      setSaved(true)
      setTimeout(() => { setSaved(false); setError(null) }, 4000)
    }
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h2>

      {saved && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
          <CheckCircle size={20} />
          Settings saved successfully!
        </div>
      )}

      {error && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <div className="space-y-6">
        {/* Detection Thresholds */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
            <Sliders className="text-blue-600" size={24} />
            Detection Thresholds
          </h3>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-gray-100">
                Exact Match Threshold: {settings.exactMatchThreshold}%
              </label>
              <input
                type="range"
                min="80"
                max="100"
                value={settings.exactMatchThreshold}
                onChange={(e) => handleChange('exactMatchThreshold', parseInt(e.target.value))}
                className="w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                Minimum similarity for exact match detection
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-gray-100">
                Semantic High Threshold: {settings.semanticHighThreshold}%
              </label>
              <input
                type="range"
                min="50"
                max="90"
                value={settings.semanticHighThreshold}
                onChange={(e) => handleChange('semanticHighThreshold', parseInt(e.target.value))}
                className="w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                High confidence semantic similarity threshold
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-gray-100">
                Semantic Low Threshold: {settings.semanticLowThreshold}%
              </label>
              <input
                type="range"
                min="20"
                max="60"
                value={settings.semanticLowThreshold}
                onChange={(e) => handleChange('semanticLowThreshold', parseInt(e.target.value))}
                className="w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                Minimum threshold for flagging potential matches
              </p>
            </div>
          </div>
        </div>

        {/* General Settings */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
            <Bell className="text-green-600" size={24} />
            General Settings
          </h3>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">Enable Notifications</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Get notified when analysis completes</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enableNotifications}
                  onChange={(e) => handleChange('enableNotifications', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">Auto-Analyze on Upload</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Automatically run analysis after upload</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoAnalyze}
                  onChange={(e) => handleChange('autoAnalyze', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">Enable Embedding Cache</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">80-90% faster analysis with caching</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enableCache}
                  onChange={(e) => handleChange('enableCache', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* File & Language Settings */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
            <Database className="text-purple-600" size={24} />
            File & Language Settings
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-gray-100">
                Max File Size (MB)
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={settings.maxFileSize}
                onChange={(e) => handleChange('maxFileSize', parseInt(e.target.value))}
                className="w-full px-4 py-2 border dark:border-gray-600 rounded-lg dark:bg-gray-700"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-gray-100">
                Default Language
              </label>
              <select
                value={settings.language}
                onChange={(e) => handleChange('language', e.target.value)}
                className="w-full px-4 py-2 border dark:border-gray-600 rounded-lg dark:bg-gray-700"
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="auto">Auto-detect</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-gray-100">
                Report Format
              </label>
              <select
                value={settings.reportFormat}
                onChange={(e) => handleChange('reportFormat', e.target.value)}
                className="w-full px-4 py-2 border dark:border-gray-600 rounded-lg dark:bg-gray-700"
              >
                <option value="pdf">PDF</option>
                <option value="html">HTML</option>
                <option value="json">JSON</option>
              </select>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Save size={20} />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  )
}
