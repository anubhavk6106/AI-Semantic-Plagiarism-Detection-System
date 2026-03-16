import { useState, useEffect } from 'react'
import { Brain, TrendingUp, AlertTriangle, Lightbulb, Target, Award, Users, BookOpen } from 'lucide-react'

export default function AIInsights() {
  const [insights, setInsights] = useState({
    patterns: [],
    recommendations: [],
    predictions: [],
    trends: []
  })

  useEffect(() => {
    // Simulate AI-generated insights
    setInsights({
      patterns: [
        {
          id: 1,
          title: 'Collaboration Ring Detected',
          description: '5 students show similar writing patterns in Section 3',
          severity: 'high',
          students: ['Alice', 'Bob', 'Charlie', 'David', 'Eve'],
          confidence: 92
        },
        {
          id: 2,
          title: 'Common Source Usage',
          description: '12 students cited the same obscure paper',
          severity: 'medium',
          students: ['Multiple students'],
          confidence: 78
        },
        {
          id: 3,
          title: 'Paraphrasing Pattern',
          description: 'Systematic paraphrasing detected across 3 submissions',
          severity: 'high',
          students: ['Frank', 'Grace', 'Henry'],
          confidence: 85
        }
      ],
      recommendations: [
        {
          id: 1,
          icon: Target,
          title: 'Adjust Semantic Threshold',
          description: 'Consider lowering semantic threshold to 65% for better detection',
          impact: 'high',
          action: 'Update Settings'
        },
        {
          id: 2,
          icon: Users,
          title: 'Review Batch CS101-2024',
          description: 'Unusual similarity patterns detected in this batch',
          impact: 'medium',
          action: 'View Batch'
        },
        {
          id: 3,
          icon: BookOpen,
          title: 'Update Corpus',
          description: 'Add recent academic papers to improve detection',
          impact: 'medium',
          action: 'Manage Corpus'
        }
      ],
      predictions: [
        {
          metric: 'Expected Submissions',
          value: '45',
          trend: 'up',
          change: '+12%',
          period: 'Next 7 days'
        },
        {
          metric: 'Flagged Rate',
          value: '18%',
          trend: 'down',
          change: '-3%',
          period: 'Next week'
        },
        {
          metric: 'Processing Time',
          value: '2.1s',
          trend: 'down',
          change: '-0.3s',
          period: 'Improving'
        }
      ],
      trends: [
        { week: 'Week 1', submissions: 32, flagged: 8 },
        { week: 'Week 2', submissions: 45, flagged: 12 },
        { week: 'Week 3', submissions: 38, flagged: 7 },
        { week: 'Week 4', submissions: 52, flagged: 15 }
      ]
    })
  }, [])

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
      case 'medium': return 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200'
      case 'low': return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
    }
  }

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'high': return 'text-red-600 dark:text-red-400'
      case 'medium': return 'text-orange-600 dark:text-orange-400'
      case 'low': return 'text-green-600 dark:text-green-400'
      default: return 'text-gray-600 dark:text-gray-400'
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
          <Brain className="text-purple-600" size={36} />
          AI Insights
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Machine learning-powered analysis and recommendations
        </p>
      </div>

      {/* AI-Detected Patterns */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
          <AlertTriangle className="text-orange-500" size={24} />
          Detected Patterns
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {insights.patterns.map(pattern => (
            <div key={pattern.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 hover:shadow-xl transition">
              <div className="flex items-start justify-between mb-3">
                <h4 className="font-semibold text-gray-900 dark:text-white">{pattern.title}</h4>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(pattern.severity)}`}>
                  {pattern.severity}
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                {pattern.description}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users size={16} className="text-gray-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {Array.isArray(pattern.students) ? pattern.students.length : 0} students
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 w-20">
                    <div 
                      className="bg-purple-500 h-2 rounded-full"
                      style={{ width: `${pattern.confidence}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-600 dark:text-gray-400">{pattern.confidence}%</span>
                </div>
              </div>
              <button className="mt-4 w-full py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm">
                Investigate
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
          <Lightbulb className="text-yellow-500" size={24} />
          Smart Recommendations
        </h3>
        <div className="space-y-4">
          {insights.recommendations.map(rec => {
            const Icon = rec.icon
            return (
              <div key={rec.id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 flex items-start gap-4">
                <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                  <Icon className="text-blue-600 dark:text-blue-400" size={24} />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-1">{rec.title}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{rec.description}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 dark:text-gray-400">Impact:</span>
                    <span className={`text-xs font-medium ${getImpactColor(rec.impact)}`}>
                      {rec.impact.toUpperCase()}
                    </span>
                  </div>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm">
                  {rec.action}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* Predictions */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
          <TrendingUp className="text-green-500" size={24} />
          AI Predictions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {insights.predictions.map((pred, idx) => (
            <div key={idx} className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-lg shadow-lg p-6">
              <p className="text-sm opacity-90 mb-2">{pred.metric}</p>
              <p className="text-4xl font-bold mb-2">{pred.value}</p>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  pred.trend === 'up' ? 'bg-green-500' : 'bg-red-500'
                }`}>
                  {pred.change}
                </span>
                <span className="text-sm opacity-75">{pred.period}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trend Analysis */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
          <Award className="text-blue-500" size={24} />
          Trend Analysis
        </h3>
        <div className="space-y-4">
          {insights.trends.map((trend, idx) => (
            <div key={idx} className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400 w-20">
                {trend.week}
              </span>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-6">
                    <div 
                      className="bg-blue-500 h-6 rounded-full flex items-center justify-end pr-2"
                      style={{ width: `${(trend.submissions / 60) * 100}%` }}
                    >
                      <span className="text-xs text-white font-medium">{trend.submissions}</span>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 w-24">Submissions</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-6">
                    <div 
                      className="bg-red-500 h-6 rounded-full flex items-center justify-end pr-2"
                      style={{ width: `${(trend.flagged / 20) * 100}%` }}
                    >
                      <span className="text-xs text-white font-medium">{trend.flagged}</span>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 w-24">Flagged</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
