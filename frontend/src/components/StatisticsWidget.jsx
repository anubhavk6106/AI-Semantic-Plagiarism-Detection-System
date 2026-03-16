import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Activity, Clock } from 'lucide-react'

export default function StatisticsWidget() {
  const [stats, setStats] = useState({
    todaySubmissions: 12,
    todayChange: 8.5,
    avgProcessingTime: 2.3,
    timeChange: -12.3,
    activeAnalyses: 3,
    queuedAnalyses: 1
  })

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        activeAnalyses: Math.floor(Math.random() * 5),
        queuedAnalyses: Math.floor(Math.random() * 3)
      }))
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-4 rounded-lg shadow">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm opacity-90">Today's Submissions</span>
          <Activity size={20} />
        </div>
        <div className="flex items-end justify-between">
          <span className="text-3xl font-bold">{stats.todaySubmissions}</span>
          <div className="flex items-center gap-1 text-sm">
            <TrendingUp size={16} />
            <span>+{stats.todayChange}%</span>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-4 rounded-lg shadow">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm opacity-90">Avg Processing</span>
          <Clock size={20} />
        </div>
        <div className="flex items-end justify-between">
          <span className="text-3xl font-bold">{stats.avgProcessingTime}s</span>
          <div className="flex items-center gap-1 text-sm">
            <TrendingDown size={16} />
            <span>{stats.timeChange}%</span>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-4 rounded-lg shadow">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm opacity-90">Active Analyses</span>
          <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
        </div>
        <div className="flex items-end justify-between">
          <span className="text-3xl font-bold">{stats.activeAnalyses}</span>
          <span className="text-sm opacity-90">running</span>
        </div>
      </div>

      <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-4 rounded-lg shadow">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm opacity-90">Queued</span>
          <Activity size={20} />
        </div>
        <div className="flex items-end justify-between">
          <span className="text-3xl font-bold">{stats.queuedAnalyses}</span>
          <span className="text-sm opacity-90">waiting</span>
        </div>
      </div>
    </div>
  )
}
