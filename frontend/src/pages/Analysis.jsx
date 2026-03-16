import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Download, ArrowLeft, AlertTriangle, CheckCircle, Info, Shield, Loader } from 'lucide-react'
import PlagiarismHeatmap from '../components/PlagiarismHeatmap'
import FlaggedSentences from '../components/FlaggedSentences'
import LoadingSpinner from '../components/LoadingSpinner'
import { getSubmission, generateReport } from '../api/api'

export default function Analysis() {
  const { id } = useParams()
  const [reportData, setReportData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    fetchAnalysis()
  }, [id])

  const fetchAnalysis = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const data = await getSubmission(id)
      
      // Transform data for display
      const analysis = data.analysis_result || {}
      const layerStats = analysis.layer_stats || {}
      
      setReportData({
        student: data.student_name || 'Unknown',
        registrationNo: data.registration_no || '—',
        section: data.section || '—',
        subject: data.subject || '—',
        submittedAt: new Date(data.submitted_at).toLocaleString(),
        overallScore: analysis.overall_score || 0,
        confidence: analysis.confidence || 'N/A',
        totalSentences: analysis.total_sentences || 0,
        flaggedSentences: analysis.flagged_sentences?.length || 0,
        flaggedSentencesList: analysis.flagged_sentences || [],
        sections: analysis.sections || {},
        detectionLayers: {
          layer1: {
            name: 'Exact Match',
            flagged: layerStats.layer1 || 0,
            percentage: analysis.total_sentences > 0
              ? Math.round(((layerStats.layer1 || 0) / analysis.total_sentences) * 100)
              : 0
          },
          layer2: {
            name: 'Semantic Similarity',
            flagged: layerStats.layer2 || 0,
            percentage: analysis.total_sentences > 0
              ? Math.round(((layerStats.layer2 || 0) / analysis.total_sentences) * 100)
              : 0
          },
          layer3: {
            name: 'Paraphrase Detection',
            flagged: layerStats.layer3 || 0,
            percentage: analysis.total_sentences > 0
              ? Math.round(((layerStats.layer3 || 0) / analysis.total_sentences) * 100)
              : 0
          }
        }
      })
    } catch (err) {
      setError(err.message)
      console.error('Analysis fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadReport = async () => {
    try {
      setDownloading(true)
      const blob = await generateReport(id)
      
      // Create download link
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `plagiarism_report_${id}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      alert('Failed to download report: ' + err.message)
    } finally {
      setDownloading(false)
    }
  }

  if (loading) {
    return <LoadingSpinner message="Loading analysis report..." />
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="mx-auto text-red-500 mb-4" size={48} />
        <h3 className="text-xl font-semibold mb-2">Error Loading Report</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <Link to="/" className="text-blue-600 hover:underline">
          ← Back to Dashboard
        </Link>
      </div>
    )
  }

  if (!reportData) {
    return (
      <div className="text-center py-12">
        <Info className="mx-auto text-gray-400 mb-4" size={48} />
        <h3 className="text-xl font-semibold mb-2">No Report Found</h3>
        <Link to="/" className="text-blue-600 hover:underline">
          ← Back to Dashboard
        </Link>
      </div>
    )
  }

  const getScoreColor = (score) => {
    if (score > 70) return 'text-red-600'
    if (score > 40) return 'text-orange-600'
    return 'text-green-600'
  }

  const getScoreBg = (score) => {
    if (score > 70) return 'bg-red-50 border-red-200'
    if (score > 40) return 'bg-orange-50 border-orange-200'
    return 'bg-green-50 border-green-200'
  }

  const getConfidenceBadge = (confidence) => {
    const badges = {
      High: 'bg-red-100 text-red-800',
      Medium: 'bg-orange-100 text-orange-800',
      Low: 'bg-yellow-100 text-yellow-800'
    }
    return badges[confidence] || badges.Low
  }

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <Link to="/" className="text-gray-600 hover:text-gray-900">
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h2 className="text-3xl font-bold">Analysis Report</h2>
            <p className="text-gray-600 mt-1">{reportData.student} — {reportData.submittedAt}</p>
            <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-500 dark:text-gray-400">
              {reportData.registrationNo !== '—' && (
                <span className="flex items-center gap-1">
                  <span className="font-medium text-gray-700 dark:text-gray-300">Reg No:</span> {reportData.registrationNo}
                </span>
              )}
              {reportData.section !== '—' && (
                <span className="flex items-center gap-1">
                  <span className="font-medium text-gray-700 dark:text-gray-300">Section:</span> {reportData.section}
                </span>
              )}
              {reportData.subject !== '—' && (
                <span className="flex items-center gap-1">
                  <span className="font-medium text-gray-700 dark:text-gray-300">Subject:</span> {reportData.subject}
                </span>
              )}
            </div>
          </div>
        </div>
        <button 
          onClick={handleDownloadReport}
          disabled={downloading}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400"
        >
          <Download size={20} />
          {downloading ? 'Downloading...' : 'Download PDF'}
        </button>
      </div>

      {/* Overall Score Card */}
      <div className={`border-2 p-8 rounded-lg shadow-lg mb-6 ${getScoreBg(reportData.overallScore)}`}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-700 mb-2">Overall Plagiarism Score</h3>
            <div className={`text-7xl font-bold ${getScoreColor(reportData.overallScore)}`}>
              {reportData.overallScore}%
            </div>
            <div className="flex items-center gap-3 mt-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getConfidenceBadge(reportData.confidence)}`}>
                {reportData.confidence} Confidence
              </span>
              <span className="text-gray-600">
                {reportData.flaggedSentences} of {reportData.totalSentences} sentences flagged
              </span>
            </div>
          </div>
          <div className="text-center">
            {reportData.overallScore > 70 ? (
              <AlertTriangle className="text-red-500 mx-auto mb-2" size={64} />
            ) : reportData.overallScore > 40 ? (
              <Info className="text-orange-500 mx-auto mb-2" size={64} />
            ) : (
              <CheckCircle className="text-green-500 mx-auto mb-2" size={64} />
            )}
            <p className="text-sm font-medium text-gray-700">
              {reportData.overallScore > 70 ? 'High Risk' : 
               reportData.overallScore > 40 ? 'Review Needed' : 
               'Acceptable'}
            </p>
          </div>
        </div>
      </div>

      {/* Detection Layers Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-red-500">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-gray-700">Layer 1: Exact Match</h4>
            <Shield className="text-red-500" size={24} />
          </div>
          <p className="text-3xl font-bold text-red-600">{reportData.detectionLayers.layer1.percentage}%</p>
          <p className="text-sm text-gray-600 mt-1">
            {reportData.detectionLayers.layer1.flagged} sentences flagged
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-orange-500">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-gray-700">Layer 2: Semantic</h4>
            <Shield className="text-orange-500" size={24} />
          </div>
          <p className="text-3xl font-bold text-orange-600">{reportData.detectionLayers.layer2.percentage}%</p>
          <p className="text-sm text-gray-600 mt-1">
            {reportData.detectionLayers.layer2.flagged} sentences flagged
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-yellow-500">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-gray-700">Layer 3: Paraphrase</h4>
            <Shield className="text-yellow-500" size={24} />
          </div>
          <p className="text-3xl font-bold text-yellow-600">{reportData.detectionLayers.layer3.percentage}%</p>
          <p className="text-sm text-gray-600 mt-1">
            {reportData.detectionLayers.layer3.flagged} sentences flagged
          </p>
        </div>
      </div>

      {/* Heatmap and Flagged Sentences */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PlagiarismHeatmap sections={Object.entries(reportData.sections).map(([name, data]) => ({
          name,
          score: data.score,
          status: data.status
        }))} />
        <FlaggedSentences sentences={reportData.flaggedSentencesList} />
      </div>
    </div>
  )
}
