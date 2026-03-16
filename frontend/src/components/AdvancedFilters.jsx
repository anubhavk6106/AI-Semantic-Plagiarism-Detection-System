import { useState } from 'react'
import { Filter, X } from 'lucide-react'

export default function AdvancedFilters({ onFilterChange, onReset }) {
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    scoreMin: '',
    scoreMax: '',
    status: 'all',
    confidence: 'all',
    batchId: ''
  })

  const handleChange = (key, value) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  const handleReset = () => {
    const resetFilters = {
      scoreMin: '',
      scoreMax: '',
      status: 'all',
      confidence: 'all',
      batchId: ''
    }
    setFilters(resetFilters)
    onReset()
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowFilters(!showFilters)}
        className="flex items-center gap-2 px-4 py-2 border dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
      >
        <Filter size={18} />
        Filters
      </button>

      {showFilters && (
        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 border dark:border-gray-600 rounded-lg shadow-lg p-4 z-10">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Advanced Filters</h3>
            <button onClick={() => setShowFilters(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm mb-1">Min Score</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={filters.scoreMin}
                  onChange={(e) => handleChange('scoreMin', e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 border dark:border-gray-600 rounded dark:bg-gray-700 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">Max Score</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={filters.scoreMax}
                  onChange={(e) => handleChange('scoreMax', e.target.value)}
                  placeholder="100"
                  className="w-full px-3 py-2 border dark:border-gray-600 rounded dark:bg-gray-700 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm mb-1">Status</label>
              <select
                value={filters.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className="w-full px-3 py-2 border dark:border-gray-600 rounded dark:bg-gray-700 text-sm"
              >
                <option value="all">All</option>
                <option value="clean">Clean</option>
                <option value="review">Review</option>
                <option value="flagged">Flagged</option>
              </select>
            </div>

            <div>
              <label className="block text-sm mb-1">Confidence</label>
              <select
                value={filters.confidence}
                onChange={(e) => handleChange('confidence', e.target.value)}
                className="w-full px-3 py-2 border dark:border-gray-600 rounded dark:bg-gray-700 text-sm"
              >
                <option value="all">All</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-sm mb-1">Batch ID</label>
              <input
                type="text"
                value={filters.batchId}
                onChange={(e) => handleChange('batchId', e.target.value)}
                placeholder="e.g., CS101-2024"
                className="w-full px-3 py-2 border dark:border-gray-600 rounded dark:bg-gray-700 text-sm"
              />
            </div>

            <button
              onClick={handleReset}
              className="w-full py-2 text-sm text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900 rounded transition"
            >
              Reset Filters
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
