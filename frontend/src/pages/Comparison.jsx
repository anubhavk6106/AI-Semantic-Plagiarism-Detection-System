import { useState, useEffect } from 'react'
import { ArrowLeftRight, Search, Users, AlertTriangle, TrendingUp, Download } from 'lucide-react'
import { getSubmissions, getSubmission } from '../api/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Comparison() {
  const [submissions, setSubmissions] = useState([])
  const [selectedDoc1, setSelectedDoc1] = useState(null)
  const [selectedDoc2, setSelectedDoc2] = useState(null)
  const [comparisonResult, setComparisonResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [searchTerm1, setSearchTerm1] = useState('')
  const [searchTerm2, setSearchTerm2] = useState('')

  useEffect(() => {
    fetchSubmissions()
  }, [])

  const fetchSubmissions = async () => {
    try {
      const data = await getSubmissions()
      setSubmissions(data.submissions || [])
    } catch (err) {
      console.error('Failed to fetch submissions:', err)
    }
  }

  const handleCompare = async () => {
    if (!selectedDoc1 || !selectedDoc2) return

    setLoading(true)
    try {
      // Fetch full submission data for both docs
      const [data1, data2] = await Promise.all([
        getSubmission(selectedDoc1._id),
        getSubmission(selectedDoc2._id)
      ])

      const analysis1 = data1.analysis_result || {}
      const analysis2 = data2.analysis_result || {}

      // Find common flagged sources between both submissions
      const sources1 = new Set(
        (analysis1.flagged_sentences || []).map(s => s.source)
      )
      const sources2 = new Set(
        (analysis2.flagged_sentences || []).map(s => s.source)
      )
      const commonSources = [...sources1].filter(s => sources2.has(s) && s !== 'Unknown')

      // Find common flagged phrases
      const phrases1 = (analysis1.flagged_sentences || []).map(s => s.text)
      const phrases2 = (analysis2.flagged_sentences || []).map(s => s.text)
      const commonPhrases = phrases1.filter(p =>
        phrases2.some(p2 => p2.toLowerCase().includes(p.toLowerCase().slice(0, 30)))
      ).slice(0, 5)

      // Similarity: average of both scores as a rough cross-doc estimate
      const score1 = analysis1.overall_score || selectedDoc1.plagiarism_score || 0
      const score2 = analysis2.overall_score || selectedDoc2.plagiarism_score || 0
      const similarity = Math.round((score1 + score2) / 2)

      const verdict = similarity > 50 || commonPhrases.length > 2 ? 'Suspicious' : 'Acceptable'

      setComparisonResult({
        similarity,
        matchedSentences: commonPhrases.length,
        commonPhrases: commonPhrases.length > 0
          ? commonPhrases
          : commonSources.length > 0
            ? commonSources.map(s => `Common source: ${s}`)
            : ['No direct phrase overlap detected'],
        verdict
      })
    } catch (err) {
      console.error('Comparison failed:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredSubmissions1 = submissions.filter(s =>
    s.student_name.toLowerCase().includes(searchTerm1.toLowerCase())
  )

  const filteredSubmissions2 = submissions.filter(s =>
    s.student_name.toLowerCase().includes(searchTerm2.toLowerCase()) &&
    s._id !== selectedDoc1?._id
  )

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Document Comparison</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Document 1 Selection */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
            <Users className="text-blue-600" size={20} />
            Document 1
          </h3>
          <input
            type="text"
            placeholder="Search student..."
            value={searchTerm1}
            onChange={(e) => setSearchTerm1(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg mb-4 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
          />
          <div className="max-h-96 overflow-y-auto space-y-2">
            {filteredSubmissions1.map(sub => (
              <div
                key={sub._id}
                onClick={() => setSelectedDoc1(sub)}
                className={`p-3 border rounded-lg cursor-pointer transition ${
                  selectedDoc1?._id === sub._id
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900'
                    : 'border-gray-200 dark:border-gray-600 hover:border-blue-300'
                }`}
              >
                <p className="font-medium text-gray-900 dark:text-gray-100">{sub.student_name}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Score: {sub.plagiarism_score?.toFixed(0) || 0}%
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Document 2 Selection */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
            <Users className="text-green-600" size={20} />
            Document 2
          </h3>
          <input
            type="text"
            placeholder="Search student..."
            value={searchTerm2}
            onChange={(e) => setSearchTerm2(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg mb-4 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
          />
          <div className="max-h-96 overflow-y-auto space-y-2">
            {filteredSubmissions2.map(sub => (
              <div
                key={sub._id}
                onClick={() => setSelectedDoc2(sub)}
                className={`p-3 border rounded-lg cursor-pointer transition ${
                  selectedDoc2?._id === sub._id
                    ? 'border-green-500 bg-green-50 dark:bg-green-900'
                    : 'border-gray-200 dark:border-gray-600 hover:border-green-300'
                }`}
              >
                <p className="font-medium text-gray-900 dark:text-gray-100">{sub.student_name}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Score: {sub.plagiarism_score?.toFixed(0) || 0}%
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Compare Button */}
      <div className="text-center mb-6">
        <button
          onClick={handleCompare}
          disabled={!selectedDoc1 || !selectedDoc2 || loading}
          className={`px-8 py-3 rounded-lg font-medium transition flex items-center gap-2 mx-auto ${
            !selectedDoc1 || !selectedDoc2 || loading
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          <ArrowLeftRight size={20} />
          {loading ? 'Comparing...' : 'Compare Documents'}
        </button>
      </div>

      {/* Comparison Results */}
      {loading && <LoadingSpinner message="Analyzing similarities..." />}

      {comparisonResult && !loading && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h3 className="text-xl font-semibold mb-6 text-gray-900 dark:text-white">Comparison Results</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-300">Similarity Score</p>
              <p className="text-3xl font-bold text-blue-600">{comparisonResult.similarity}%</p>
            </div>
            <div className="bg-orange-50 dark:bg-orange-900 p-4 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-300">Matched Sentences</p>
              <p className="text-3xl font-bold text-orange-600">{comparisonResult.matchedSentences}</p>
            </div>
            <div className={`p-4 rounded-lg ${
              comparisonResult.verdict === 'Suspicious'
                ? 'bg-red-50 dark:bg-red-900'
                : 'bg-green-50 dark:bg-green-900'
            }`}>
              <p className="text-sm text-gray-600 dark:text-gray-300">Verdict</p>
              <p className={`text-2xl font-bold ${
                comparisonResult.verdict === 'Suspicious' ? 'text-red-600' : 'text-green-600'
              }`}>
                {comparisonResult.verdict}
              </p>
            </div>
          </div>

          <div className="border-t dark:border-gray-700 pt-6">
            <h4 className="font-semibold mb-3 text-gray-900 dark:text-white">Common Phrases Detected</h4>
            <div className="space-y-2">
              {comparisonResult.commonPhrases.map((phrase, idx) => (
                <div key={idx} className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded">
                  <AlertTriangle size={16} className="text-orange-500" />
                  <span className="text-gray-900 dark:text-gray-100">{phrase}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
