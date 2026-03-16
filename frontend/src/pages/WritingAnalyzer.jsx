import { useState } from 'react'
import { FileText, BarChart3, BookOpen, Sparkles, TrendingUp, AlertCircle } from 'lucide-react'

export default function WritingAnalyzer() {
  const [text, setText] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)

  const analyzeWriting = async () => {
    if (!text.trim()) return

    setAnalyzing(true)
    
    // Simulate AI analysis
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const words = text.split(/\s+/).length
    const sentences = text.split(/[.!?]+/).length
    const avgWordLength = text.replace(/\s/g, '').length / words
    
    setAnalysis({
      readability: {
        score: Math.floor(Math.random() * 30 + 60),
        level: 'College',
        grade: '12-16'
      },
      vocabulary: {
        uniqueWords: Math.floor(words * 0.6),
        complexity: Math.floor(Math.random() * 30 + 60),
        academicWords: Math.floor(words * 0.15)
      },
      structure: {
        sentences: sentences,
        avgSentenceLength: Math.floor(words / sentences),
        paragraphs: text.split(/\n\n+/).length
      },
      style: {
        tone: 'Formal',
        voice: 'Active',
        clarity: Math.floor(Math.random() * 20 + 75)
      },
      suggestions: [
        'Consider varying sentence length for better flow',
        'Use more transition words between paragraphs',
        'Some sentences could be more concise',
        'Good use of academic vocabulary'
      ],
      strengths: [
        'Clear thesis statement',
        'Logical argument structure',
        'Appropriate citation style',
        'Strong conclusion'
      ],
      improvements: [
        'Add more supporting evidence',
        'Expand on counterarguments',
        'Improve topic sentences'
      ]
    })
    
    setAnalyzing(false)
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
          <Sparkles className="text-purple-600" size={36} />
          Writing Analyzer
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          AI-powered writing quality and style analysis
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Paste Your Text
          </h3>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your essay or document here for instant analysis..."
            className="w-full h-96 p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
          <div className="flex justify-between items-center mt-4">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {text.split(/\s+/).filter(w => w).length} words
            </span>
            <button
              onClick={analyzeWriting}
              disabled={!text.trim() || analyzing}
              className={`px-6 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
                !text.trim() || analyzing
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-purple-600 text-white hover:bg-purple-700'
              }`}
            >
              <Sparkles size={18} />
              {analyzing ? 'Analyzing...' : 'Analyze Writing'}
            </button>
          </div>
        </div>

        {/* Results Section */}
        <div className="space-y-6">
          {!analysis ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12 text-center">
              <FileText size={64} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 dark:text-gray-400">
                Paste your text and click "Analyze Writing" to get instant feedback
              </p>
            </div>
          ) : (
            <>
              {/* Readability Score */}
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg shadow-lg p-6">
                <h4 className="text-sm opacity-90 mb-2">Readability Score</h4>
                <div className="flex items-end gap-4">
                  <p className="text-5xl font-bold">{analysis.readability.score}</p>
                  <div className="mb-2">
                    <p className="text-sm">{analysis.readability.level}</p>
                    <p className="text-xs opacity-75">Grade {analysis.readability.grade}</p>
                  </div>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Vocabulary</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {analysis.vocabulary.complexity}%
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {analysis.vocabulary.uniqueWords} unique words
                  </p>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Clarity</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {analysis.style.clarity}%
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {analysis.style.tone} tone
                  </p>
                </div>
              </div>

              {/* Structure Info */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <h4 className="font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
                  <BarChart3 size={20} className="text-green-500" />
                  Document Structure
                </h4>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Sentences</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-gray-100">
                      {analysis.structure.sentences}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Avg Length</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-gray-100">
                      {analysis.structure.avgSentenceLength}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Paragraphs</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-gray-100">
                      {analysis.structure.paragraphs}
                    </p>
                  </div>
                </div>
              </div>

              {/* Strengths */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <h4 className="font-semibold mb-3 text-gray-900 dark:text-white flex items-center gap-2">
                  <TrendingUp size={20} className="text-green-500" />
                  Strengths
                </h4>
                <ul className="space-y-2">
                  {analysis.strengths.map((strength, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <span className="text-green-500 mt-0.5">✓</span>
                      {strength}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Suggestions */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <h4 className="font-semibold mb-3 text-gray-900 dark:text-white flex items-center gap-2">
                  <AlertCircle size={20} className="text-orange-500" />
                  Suggestions for Improvement
                </h4>
                <ul className="space-y-2">
                  {analysis.suggestions.map((suggestion, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <span className="text-orange-500 mt-0.5">→</span>
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
