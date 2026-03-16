import { useState } from 'react'
import { Link2, ExternalLink, Award, AlertTriangle, CheckCircle } from 'lucide-react'

export default function SourceTracker({ submissionId }) {
  const [sources] = useState([
    {
      id: 1,
      url: 'https://arxiv.org/abs/2103.00020',
      title: 'Attention Is All You Need',
      credibility: 'High',
      matchPercentage: 45,
      citations: 15234,
      type: 'Academic Paper',
      domain: 'arxiv.org'
    },
    {
      id: 2,
      url: 'https://en.wikipedia.org/wiki/Machine_learning',
      title: 'Machine Learning - Wikipedia',
      credibility: 'Medium',
      matchPercentage: 23,
      citations: 0,
      type: 'Encyclopedia',
      domain: 'wikipedia.org'
    },
    {
      id: 3,
      url: 'https://medium.com/ai-blog/understanding-transformers',
      title: 'Understanding Transformers',
      credibility: 'Low',
      matchPercentage: 12,
      citations: 0,
      type: 'Blog Post',
      domain: 'medium.com'
    },
    {
      id: 4,
      url: 'https://ieee.org/document/8901234',
      title: 'Deep Learning Applications in NLP',
      credibility: 'High',
      matchPercentage: 34,
      citations: 892,
      type: 'Academic Paper',
      domain: 'ieee.org'
    }
  ])

  const getCredibilityColor = (credibility) => {
    switch (credibility) {
      case 'High': return 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
      case 'Medium': return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
      case 'Low': return 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
    }
  }

  const getCredibilityIcon = (credibility) => {
    switch (credibility) {
      case 'High': return <Award className="text-green-500" size={20} />
      case 'Medium': return <AlertTriangle className="text-yellow-500" size={20} />
      case 'Low': return <AlertTriangle className="text-red-500" size={20} />
      default: return <CheckCircle className="text-gray-500" size={20} />
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
      <div className="p-6 border-b dark:border-gray-700">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Link2 className="text-blue-500" size={24} />
          Source Tracker
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Detected sources ranked by credibility
        </p>
      </div>

      <div className="p-6">
        <div className="space-y-4">
          {sources.map((source, idx) => (
            <div 
              key={source.id}
              className="border dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg font-bold text-gray-400">#{idx + 1}</span>
                    {getCredibilityIcon(source.credibility)}
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getCredibilityColor(source.credibility)}`}>
                      {source.credibility} Credibility
                    </span>
                    <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs">
                      {source.type}
                    </span>
                  </div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-1">
                    {source.title}
                  </h4>
                  <a 
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                  >
                    {source.domain}
                    <ExternalLink size={12} />
                  </a>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-orange-600">{source.matchPercentage}%</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Match</p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                  {source.citations > 0 && (
                    <span>{source.citations.toLocaleString()} citations</span>
                  )}
                  <span>Domain: {source.domain}</span>
                </div>
                <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition">
                  View Matches
                </button>
              </div>

              {/* Match visualization */}
              <div className="mt-3">
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-orange-400 to-red-500 h-2 rounded-full transition-all"
                    style={{ width: `${source.matchPercentage}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
          <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
            Source Quality Summary
          </h4>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-blue-700 dark:text-blue-300">High Credibility</p>
              <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                {sources.filter(s => s.credibility === 'High').length}
              </p>
            </div>
            <div>
              <p className="text-blue-700 dark:text-blue-300">Medium Credibility</p>
              <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                {sources.filter(s => s.credibility === 'Medium').length}
              </p>
            </div>
            <div>
              <p className="text-blue-700 dark:text-blue-300">Low Credibility</p>
              <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                {sources.filter(s => s.credibility === 'Low').length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
