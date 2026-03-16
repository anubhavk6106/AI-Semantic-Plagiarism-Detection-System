import { useState } from 'react'
import { X, Download, FileText, FileJson, FileCode } from 'lucide-react'

export default function ExportModal({ isOpen, onClose, submissionId }) {
  const [format, setFormat] = useState('pdf')
  const [includeDetails, setIncludeDetails] = useState(true)
  const [includeHeatmap, setIncludeHeatmap] = useState(true)
  const [exporting, setExporting] = useState(false)

  if (!isOpen) return null

  const handleExport = async () => {
    setExporting(true)
    try {
      // Implement export logic
      await new Promise(resolve => setTimeout(resolve, 1500))
      alert(`Exported as ${format.toUpperCase()}`)
      onClose()
    } catch (err) {
      console.error('Export failed:', err)
    } finally {
      setExporting(false)
    }
  }

  const getFormatIcon = (fmt) => {
    switch (fmt) {
      case 'pdf': return <FileText size={20} />
      case 'json': return <FileJson size={20} />
      case 'html': return <FileCode size={20} />
      default: return <FileText size={20} />
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Export Report</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Format</label>
            <div className="grid grid-cols-3 gap-2">
              {['pdf', 'json', 'html'].map(fmt => (
                <button
                  key={fmt}
                  onClick={() => setFormat(fmt)}
                  className={`flex flex-col items-center gap-2 p-3 border rounded-lg transition ${
                    format === fmt
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900'
                      : 'border-gray-300 dark:border-gray-600 hover:border-blue-300'
                  }`}
                >
                  {getFormatIcon(fmt)}
                  <span className="text-sm font-medium uppercase">{fmt}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={includeDetails}
                onChange={(e) => setIncludeDetails(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm">Include detailed analysis</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={includeHeatmap}
                onChange={(e) => setIncludeHeatmap(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm">Include heatmap visualization</span>
            </label>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleExport}
              disabled={exporting}
              className={`flex-1 px-4 py-2 rounded-lg transition flex items-center justify-center gap-2 ${
                exporting
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              <Download size={18} />
              {exporting ? 'Exporting...' : 'Export'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
