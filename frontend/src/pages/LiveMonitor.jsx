import { useState, useEffect } from 'react'
import { Activity, Zap, TrendingUp, Users, Clock, AlertCircle, CheckCircle, XCircle } from 'lucide-react'

export default function LiveMonitor() {
  const [activities, setActivities] = useState([])
  const [stats, setStats] = useState({
    activeScans: 0,
    completedToday: 0,
    avgResponseTime: 0,
    systemLoad: 0
  })

  useEffect(() => {
    // Simulate real-time activity feed
    const interval = setInterval(() => {
      const newActivity = {
        id: Date.now(),
        type: ['upload', 'analysis', 'report', 'alert'][Math.floor(Math.random() * 4)],
        student: `Student ${Math.floor(Math.random() * 100)}`,
        action: ['uploaded document', 'analysis completed', 'report generated', 'high similarity detected'][Math.floor(Math.random() * 4)],
        score: Math.floor(Math.random() * 100),
        timestamp: new Date()
      }
      
      setActivities(prev => [newActivity, ...prev.slice(0, 19)])
      
      // Update stats
      setStats(prev => ({
        activeScans: Math.floor(Math.random() * 10),
        completedToday: prev.completedToday + 1,
        avgResponseTime: (Math.random() * 3 + 1).toFixed(2),
        systemLoad: Math.floor(Math.random() * 100)
      }))
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const getActivityIcon = (type) => {
    switch (type) {
      case 'upload': return <Activity className="text-blue-500" size={20} />
      case 'analysis': return <Zap className="text-yellow-500" size={20} />
      case 'report': return <CheckCircle className="text-green-500" size={20} />
      case 'alert': return <AlertCircle className="text-red-500" size={20} />
      default: return <Activity className="text-gray-500" size={20} />
    }
  }

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000)
    if (seconds < 60) return `${seconds}s ago`
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    return `${Math.floor(seconds / 3600)}h ago`
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Live Monitor</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Real-time system activity and performance</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-green-900 rounded-lg">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-green-700 dark:text-green-300 font-medium">Live</span>
        </div>
      </div>

      {/* Real-time Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm opacity-90">Active Scans</span>
            <Activity size={24} />
          </div>
          <p className="text-4xl font-bold">{stats.activeScans}</p>
          <p className="text-sm opacity-75 mt-1">Processing now</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm opacity-90">Completed Today</span>
            <CheckCircle size={24} />
          </div>
          <p className="text-4xl font-bold">{stats.completedToday}</p>
          <p className="text-sm opacity-75 mt-1">+{Math.floor(Math.random() * 20)}% vs yesterday</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm opacity-90">Avg Response</span>
            <Clock size={24} />
          </div>
          <p className="text-4xl font-bold">{stats.avgResponseTime}s</p>
          <p className="text-sm opacity-75 mt-1">Lightning fast</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm opacity-90">System Load</span>
            <TrendingUp size={24} />
          </div>
          <p className="text-4xl font-bold">{stats.systemLoad}%</p>
          <div className="w-full bg-white bg-opacity-30 rounded-full h-2 mt-2">
            <div 
              className="bg-white h-2 rounded-full transition-all duration-500"
              style={{ width: `${stats.systemLoad}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow">
          <div className="p-6 border-b dark:border-gray-700">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Activity Feed</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Live updates from the system</p>
          </div>
          <div className="p-4 max-h-[600px] overflow-y-auto">
            {activities.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <Activity size={48} className="mx-auto mb-4 opacity-50" />
                <p>Waiting for activity...</p>
              </div>
            ) : (
              <div className="space-y-3">
                {activities.map(activity => (
                  <div 
                    key={activity.id}
                    className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:shadow-md transition animate-slide-in"
                  >
                    <div className="mt-1">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {activity.student}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {activity.action}
                      </p>
                      {activity.score > 70 && (
                        <span className="inline-block mt-1 px-2 py-1 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 text-xs rounded">
                          High similarity: {activity.score}%
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {getTimeAgo(activity.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* System Health */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">System Health</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">CPU Usage</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">45%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full" style={{ width: '45%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Memory</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">62%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full" style={{ width: '62%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">API Response</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">98%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full" style={{ width: '98%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Cache Hit Rate</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">87%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-purple-500 h-2 rounded-full" style={{ width: '87%' }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Uptime</span>
                <span className="font-bold text-green-600">99.9%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Total Users</span>
                <span className="font-bold text-gray-900 dark:text-gray-100">1,234</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Active Sessions</span>
                <span className="font-bold text-blue-600">42</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Queue Length</span>
                <span className="font-bold text-orange-600">3</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
