import { useState, useEffect } from 'react'
import { Clock, Download, Trash2, Eye, Calendar } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getSubmissions, generateReport, deleteSubmission } from '../api/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function History() {
  const [submissions, setSubmissions] = useState([])
  const [filteredSubmissions, setFilteredSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [dateFilter, setDateFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('date')

  useEffect(() => {
    fetchHistory()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [submissions, dateFilter, statusFilter, sortBy])

  const fetchHistory = async () => {
    try {
      setLoading(true)
      const data = await getSubmissions()
      setSubmissions(data.submissions || [])
    } catch (err) {
      console.error('Failed to fetch history:', err)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...submissions]

    // Date filter
    if (dateFilter !== 'all') {
      const now = new Date()
      filtered = filtered.filter(sub => {
        const subDate = new Date(sub.submitted_at)
        const diffDays = Math.floor((now - subDate) / (1000 * 60 * 60 * 24))
        
        if (dateFilter === 'today') return diffDays === 0
        if (dateFilter === 'week') return diffDays <= 7
        if (dateFilter === 'month') return diffDays <= 30
        return true
      })
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(sub => {
        const score = sub.plagiarism_score || 0
        if (statusFilter === 'clean') return score <= 40
        if (statusFilter === 'review') return score > 40 && score <= 70
        if (statusFilter === 'flagged') return score > 70
        return true
      })
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.submitted_at) - new Date(a.submitted_at)
      }
      if (sortBy === 'score') {
        return (b.plagiarism_score || 0) - (a.plagiarism_score || 0)
      }
      if (sortBy === 'name') {
        return a.student_name.localeCompare(b.student_name)
      }
      return 0
    })

    setFilteredSubmissions(filtered)
  }

  const handleDelete = async (submissionId) => {
    if (!window.confirm('Are you sure you want to delete this submission? This cannot be undone.')) return
    try {
      await deleteSubmission(submissionId)
      setSubmissions(prev => prev.filter(s => s._id !== submissionId))
    } catch (err) {
      console.error('Delete failed:', err)
      alert('Failed to delete submission. Please try again.')
    }
  }

  const handleDownload = async (submissionId) => {
    try {
      const blob = await generateReport(submissionId)
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `report_${submissionId}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Download failed:', err)
    }
  }

  const getStatusBadge = (score) => {
    if (score > 70) return { text: 'Flagged', color: 'bg-red-100 text-red-800' }
    if (score > 40) return { text: 'Review', color: 'bg-orange-100 text-orange-800' }
    return { text: 'Clean', color: 'bg-green-100 text-green-800' }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) return <LoadingSpinner message="Loading history..." />

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Submission History</h2>
        <div className="flex gap-3">
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-4 py-2 border dark:border-gray-600 rounded-lg dark:bg-gray-700"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border dark:border-gray-600 rounded-lg dark:bg-gray-700"
          >
            <option value="all">All Status</option>
            <option value="clean">Clean</option>
            <option value="review">Review</option>
            <option value="flagged">Flagged</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 border dark:border-gray-600 rounded-lg dark:bg-gray-700"
          >
            <option value="date">Sort by Date</option>
            <option value="score">Sort by Score</option>
            <option value="name">Sort by Name</option>
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="p-4 border-b dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Showing {filteredSubmissions.length} of {submissions.length} submissions
          </p>
        </div>

        <div className="divide-y dark:divide-gray-700">
          {filteredSubmissions.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              No submissions found matching your filters
            </div>
          ) : (
            filteredSubmissions.map(sub => {
              const status = getStatusBadge(sub.plagiarism_score || 0)
              return (
                <div key={sub._id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100">{sub.student_name}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${status.color}`}>
                          {status.text}
                        </span>
                        {sub.batch_id && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                            {sub.batch_id}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <Calendar size={14} />
                          {formatDate(sub.submitted_at)}
                        </span>
                        <span>Score: <span className="font-bold text-gray-900 dark:text-gray-100">{sub.plagiarism_score?.toFixed(0) || 0}%</span></span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/analysis/${sub._id}`}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="View Report"
                      >
                        <Eye size={20} />
                      </Link>
                      <button
                        onClick={() => handleDownload(sub._id)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                        title="Download Report"
                      >
                        <Download size={20} />
                      </button>
                      <button
                        onClick={() => handleDelete(sub._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Delete"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
