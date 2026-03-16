import { useState } from 'react'
import { Upload, X, FileText, CheckCircle, AlertCircle } from 'lucide-react'

export default function BatchUpload({ isOpen, onClose, onComplete }) {
  const [files, setFiles] = useState([])
  const [batchId, setBatchId] = useState('')
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState({})

  if (!isOpen) return null

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files)
    setFiles(prev => [...prev, ...selectedFiles])
  }

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleBatchUpload = async () => {
    if (files.length === 0 || !batchId) return

    setUploading(true)
    
    for (let i = 0; i < files.length; i++) {
      try {
        setProgress(prev => ({ ...prev, [i]: 'uploading' }))
        
        // Simulate upload
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        setProgress(prev => ({ ...prev, [i]: 'success' }))
      } catch (err) {
        setProgress(prev => ({ ...prev, [i]: 'error' }))
      }
    }

    setUploading(false)
    setTimeout(() => {
      onComplete()
      onClose()
    }, 1000)
  }

  const getStatusIcon = (status) => {
    if (status === 'success') return <CheckCircle size={16} className="text-green-600" />
    if (status === 'error') return <AlertCircle size={16} className="text-red-600" />
    return <FileText size={16} className="text-gray-400" />
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Batch Upload</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Batch ID *</label>
            <input
              type="text"
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              placeholder="e.g., CS101-2024-Assignment1"
              className="w-full px-4 py-2 border dark:border-gray-600 rounded-lg dark:bg-gray-700"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Select Files</label>
            <input
              type="file"
              multiple
              accept=".pdf,.docx,.txt"
              onChange={handleFileSelect}
              className="w-full px-4 py-2 border dark:border-gray-600 rounded-lg dark:bg-gray-700"
            />
            <p className="text-xs text-gray-500 mt-1">
              Select multiple PDF, DOCX, or TXT files
            </p>
          </div>

          {files.length > 0 && (
            <div className="border dark:border-gray-600 rounded-lg p-4 max-h-64 overflow-y-auto">
              <p className="text-sm font-medium mb-2">{files.length} files selected</p>
              <div className="space-y-2">
                {files.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
                    <div className="flex items-center gap-2 flex-1">
                      {getStatusIcon(progress[idx])}
                      <span className="text-sm truncate">{file.name}</span>
                      <span className="text-xs text-gray-500">
                        ({(file.size / 1024).toFixed(1)} KB)
                      </span>
                    </div>
                    {!uploading && (
                      <button
                        onClick={() => removeFile(idx)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              onClick={onClose}
              disabled={uploading}
              className="flex-1 px-4 py-2 border dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleBatchUpload}
              disabled={files.length === 0 || !batchId || uploading}
              className={`flex-1 px-4 py-2 rounded-lg transition flex items-center justify-center gap-2 ${
                files.length === 0 || !batchId || uploading
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              <Upload size={18} />
              {uploading ? 'Uploading...' : `Upload ${files.length} Files`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
