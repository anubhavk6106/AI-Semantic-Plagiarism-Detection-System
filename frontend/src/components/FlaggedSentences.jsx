import { AlertTriangle, CheckCircle, Info } from 'lucide-react'

export default function FlaggedSentences({ sentences = [] }) {
  const getColorClass = (score) => {
    if (score > 70) return { border: 'border-red-500', bg: 'bg-red-50', text: 'text-red-700' }
    if (score > 40) return { border: 'border-orange-500', bg: 'bg-orange-50', text: 'text-orange-700' }
    return { border: 'border-yellow-500', bg: 'bg-yellow-50', text: 'text-yellow-700' }
  }

  const getConfidenceBadge = (confidence) => {
    const badges = {
      High: 'bg-red-100 text-red-800',
      Medium: 'bg-orange-100 text-orange-800',
      Low: 'bg-yellow-100 text-yellow-800'
    }
    return badges[confidence] || badges.Low
  }

  const getCredibilityBadge = (credibility) => {
    const badges = {
      High: 'bg-purple-100 text-purple-800',
      Medium: 'bg-blue-100 text-blue-800',
      Low: 'bg-gray-100 text-gray-800'
    }
    return badges[credibility] || badges.Low
  }

  const mockSentences = sentences.length > 0 ? sentences : []

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
      <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
        Flagged Sentences {sentences.length > 0 && <span className="text-sm font-normal text-gray-500">({sentences.length} found)</span>}
      </h3>
      
      {mockSentences.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <CheckCircle className="mx-auto mb-2" size={48} />
          <p>No plagiarism detected</p>
        </div>
      ) : (
        <div className="space-y-6">
          {mockSentences.map((sentence) => {
            const colors = getColorClass(sentence.score)
            return (
              <div key={sentence.id} className={`border-l-4 ${colors.border} ${colors.bg} p-4 rounded-r-lg`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className={colors.text} size={20} />
                    <span className={`font-semibold ${colors.text}`}>
                      Sentence {sentence.id} — {typeof sentence.score === 'number' ? sentence.score.toFixed(1) : sentence.score}%
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getConfidenceBadge(sentence.confidence)}`}>
                      {sentence.confidence} Confidence
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getCredibilityBadge(sentence.credibility)}`}>
                      {sentence.credibility} Credibility
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <p className="text-sm font-medium text-gray-700 mb-1">Your Text:</p>
                  <p className="text-gray-900">{sentence.text}</p>
                </div>

                <div className="mb-3 bg-white bg-opacity-50 p-3 rounded">
                  <p className="text-sm font-medium text-gray-700 mb-1">Matched Source:</p>
                  <p className="text-gray-800 italic mb-2">{sentence.matchedText || sentence.matched_text}</p>
                  {sentence.sourceUrl || sentence.source_url ? (
                    <a
                      href={sentence.sourceUrl || sentence.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline"
                    >
                      {sentence.source} →
                    </a>
                  ) : (
                    <span className="text-sm text-gray-600">{sentence.source}</span>
                  )}
                </div>

                <div className="bg-green-50 border border-green-200 p-3 rounded">
                  <div className="flex items-start gap-2">
                    <Info className="text-green-600 mt-0.5" size={16} />
                    <div>
                      <p className="text-sm font-medium text-green-800 mb-1">Suggested Rewrite:</p>
                      <p className="text-sm text-green-700">{sentence.suggestion}</p>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
