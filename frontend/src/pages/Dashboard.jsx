import { useState, useEffect } from 'react'
import { FileText, AlertTriangle, CheckCircle, TrendingUp, Users, Clock, RefreshCw, Search, Download } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getStatistics, getSubmissions } from '../api/api'
import LoadingSpinner from '../components/LoadingSpinner'
import AdvancedFilters from '../components/AdvancedFilters'
import { DistributionChart, LayerChart } from '../components/AnalyticsChart'
import { useNotification } from '../contexts/NotificationContext'
import QuickActions from '../components/QuickActions'
import StatisticsWidget from '../components/StatisticsWidget'

export default function Dashboard() {
  const [stats, setStats] = useState({
    total: 0,
    flagged: 0,
    clean: 0,
    avgScore: 0
  })
  const [submissions, setSubmissions] = useState([])
  const [filteredSubmissions, setFilteredSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSubmissions, setSelectedSubmissions] = useState([])
  const { addNotification } = useNotification()

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [submissions, searchTerm])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Fetch statistics and submissions
      const [statsData, submissionsData] = await Promise.all([
        getStatistics(),
        getSubmissions()
      ])
      
      setStats({
        total: statsData.total || 0,
        flagged: statsData.flagged || 0,
        clean: statsData.clean || 0,
        avgScore: statsData.avg_score || 0
      })
      setSubmissions(submissionsData.submissions || [])
      addNotification('Dashboard refreshed successfully', 'success')
    } catch (err) {
      setError(err.message)
      addNotification('Failed to load dashboard data', 'error')
      console.error('Dashboard fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = submissions.filter(sub =>
      sub.student_name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredSubmissions(filtered)
  }

  const handleFilterChange = (filters) => {
    let filtered = submissions

    // Apply score filter
    if (filters.scoreMin || filters.scoreMax) {
      filtered = filtered.filter(sub => {
        const score = sub.plagiarism_score || 0
        return score >= (filters.scoreMin || 0) && score <= (filters.scoreMax || 100)
      })
    }

    // Apply status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(sub => {
        const score = sub.plagiarism_score || 0
        const status = getStatus(score).toLowerCase()
        return status === filters.status
      })
    }

    // Apply confidence filter
    if (filters.confidence !== 'all') {
      filtered = filtered.filter(sub => 
        sub.analysis_result?.confidence === filters.confidence
      )
    }

    // Apply batch filter
    if (filters.batchId) {
      filtered = filtered.filter(sub => 
        sub.batch_id?.includes(filters.batchId)
      )
    }

    setFilteredSubmissions(filtered)
  }

  const handleBulkExport = () => {
    if (selectedSubmissions.length === 0) {
      addNotification('Please select submissions to export', 'error')
      return
    }
    addNotification(`Exporting ${selectedSubmissions.length} reports...`, 'info')
    // Implement bulk export logic
  }

  const toggleSelection = (id) => {
    setSelectedSubmissions(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const toggleSelectAll = () => {
    if (selectedSubmissions.length === filteredSubmissions.length) {
      setSelectedSubmissions([])
    } else {
      setSelectedSubmissions(filteredSubmissions.map(s => s._id))
    }
  }

  const getTimeAgo = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const seconds = Math.floor((now - date) / 1000)
    
    if (seconds < 60) return 'Just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`
    return `${Math.floor(seconds / 86400)} days ago`
  }

  const getStatus = (score) => {
    if (score > 70) return 'Flagged'
    if (score > 40) return 'Review'
    return 'Clean'
  }

  if (loading) {
    return <LoadingSpinner message="Loading dashboard..." />
  }

  const getStatusColor = (status) => {
    if (status === 'Clean') return 'bg-green-100 text-green-800'
    if (status === 'Flagged') return 'bg-red-100 text-red-800'
    return 'bg-orange-100 text-orange-800'
  }

  const getScoreColor = (score) => {
    if (score > 70) return 'text-red-600'
    if (score > 40) return 'text-orange-600'
    return 'text-green-600'
  }

  const distributionData = {
    clean: stats.clean,
    review: stats.total - stats.clean - stats.flagged,
    flagged: stats.flagged
  }

  const layerData = submissions.reduce((acc, sub) => {
    const ls = sub.analysis_result?.layer_stats
    if (ls) {
      acc.layer1 += ls.layer1 || 0
      acc.layer2 += ls.layer2 || 0
      acc.layer3 += ls.layer3 || 0
    }
    return acc
  }, { layer1: 0, layer2: 0, layer3: 0 })

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h2>
        <div className="flex gap-3">
          <button
            onClick={fetchData}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
          <Link 
            to="/upload" 
            className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
          >
            New Submission
          </Link>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-6">
          <p className="font-medium">Error loading dashboard</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Quick Actions */}
      <div className="mb-8">
        <QuickActions />
      </div>

      {/* Real-time Statistics Widget */}
      <div className="mb-8">
        <StatisticsWidget />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-500 text-sm font-medium">Total Submissions</h3>
              <p className="text-3xl font-bold mt-2">{stats.total}</p>
            </div>
            <FileText className="text-blue-500" size={40} />
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">+3 from last week</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Flagged</h3>
              <p className="text-3xl font-bold mt-2 text-red-600">{stats.flagged}</p>
            </div>
            <AlertTriangle className="text-red-500" size={40} />
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{((stats.flagged/stats.total)*100).toFixed(0)}% of total</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Clean</h3>
              <p className="text-3xl font-bold mt-2 text-green-600">{stats.clean}</p>
            </div>
            <CheckCircle className="text-green-500" size={40} />
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{((stats.clean/stats.total)*100).toFixed(0)}% of total</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Avg Similarity</h3>
              <p className="text-3xl font-bold mt-2 text-orange-600">{stats.avgScore}%</p>
            </div>
            <TrendingUp className="text-orange-500" size={40} />
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Across all submissions</p>
        </div>
      </div>

      {/* Recent Submissions Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Distribution Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Status Distribution</h3>
          <div className="h-64">
            <DistributionChart data={distributionData} />
          </div>
        </div>

        {/* Layer Detection Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Detection Layers</h3>
          <div className="h-64">
            <LayerChart data={layerData} />
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Quick Stats</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400">This Week</span>
              <span className="font-bold text-blue-600">{stats.total}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400">High Risk</span>
              <span className="font-bold text-red-600">{stats.flagged}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400">Pass Rate</span>
              <span className="font-bold text-green-600">
                {stats.total > 0 ? ((stats.clean / stats.total) * 100).toFixed(0) : 0}%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400">Avg Processing</span>
              <span className="font-bold text-gray-900 dark:text-white">2.3s</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Submissions Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="p-6 border-b dark:border-gray-700 flex justify-between items-center">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Recent Submissions</h3>
          <div className="flex gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search students..."
                className="pl-10 pr-4 py-2 border dark:border-gray-600 rounded-lg dark:bg-gray-700"
              />
            </div>
            <AdvancedFilters 
              onFilterChange={handleFilterChange}
              onReset={() => setFilteredSubmissions(submissions)}
            />
            {selectedSubmissions.length > 0 && (
              <button
                onClick={handleBulkExport}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Download size={18} />
                Export ({selectedSubmissions.length})
              </button>
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedSubmissions.length === filteredSubmissions.length && filteredSubmissions.length > 0}
                    onChange={toggleSelectAll}
                    className="w-4 h-4"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Reg No</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Section</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Score</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Confidence</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {(filteredSubmissions.length > 0 ? filteredSubmissions : submissions).length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                    No submissions yet. Upload your first assignment to get started.
                  </td>
                </tr>
              ) : (
                (filteredSubmissions.length > 0 ? filteredSubmissions : submissions).slice(0, 10).map((submission) => {
                  const score = submission.plagiarism_score || 0
                  const status = getStatus(score)
                  const confidence = submission.analysis_result?.confidence || 'N/A'
                  
                  return (
                    <tr key={submission._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4">
                        <input
                          type="checkbox"
                          checked={selectedSubmissions.includes(submission._id)}
                          onChange={() => toggleSelection(submission._id)}
                          className="w-4 h-4"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mr-3">
                            <Users size={16} className="text-blue-600 dark:text-blue-400" />
                          </div>
                          <span className="font-medium text-gray-900 dark:text-gray-100">{submission.student_name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                        {submission.registration_no || '—'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                        {submission.section || '—'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-2xl font-bold ${getScoreColor(score)}`}>
                          {score.toFixed(0)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                          {status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                        {confidence}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                        <div className="flex items-center gap-1">
                          <Clock size={14} />
                          {getTimeAgo(submission.submitted_at)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link 
                          to={`/analysis/${submission._id}`}
                          className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                        >
                          View Report →
                        </Link>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
