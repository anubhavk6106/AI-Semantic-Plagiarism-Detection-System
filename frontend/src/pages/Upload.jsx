import { useState } from 'react'
import { Upload as UploadIcon, FileText, Loader, CheckCircle, AlertCircle, X, User, Hash, BookOpen, Users } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { uploadDocument, detectPlagiarism } from '../api/api'

const inputClass = "w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
const labelClass = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5"

export default function Upload() {
  const [file, setFile] = useState(null)
  const [form, setForm] = useState({
    studentName: '',
    registrationNo: '',
    section: '',
    subject: '',
    batchId: '',
  })
  const [uploading, setUploading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const navigate = useNavigate()

  const set = (key) => (e) => setForm(prev => ({ ...prev, [key]: e.target.value }))

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(e.type === 'dragenter' || e.type === 'dragover')
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files?.[0]) validateAndSetFile(e.dataTransfer.files[0])
  }

  const validateAndSetFile = (f) => {
    setError(null)
    const ext = f.name.substring(f.name.lastIndexOf('.')).toLowerCase()
    if (!['.pdf', '.docx', '.txt'].includes(ext)) {
      setError('Invalid file type. Please upload PDF, DOCX, or TXT files only.')
      return
    }
    if (f.size > 10 * 1024 * 1024) {
      setError('File size exceeds 10MB limit.')
      return
    }
    setFile(f)
  }

  const handleUpload = async () => {
    if (!file || !form.studentName) {
      setError('Please select a file and enter student name.')
      return
    }
    try {
      setUploading(true)
      setError(null)
      setUploadProgress(30)

      const formData = new FormData()
      formData.append('file', file)
      formData.append('student_name', form.studentName)
      if (form.registrationNo) formData.append('registration_no', form.registrationNo)
      if (form.section)        formData.append('section', form.section)
      if (form.subject)        formData.append('subject', form.subject)
      if (form.batchId)        formData.append('batch_id', form.batchId)

      const uploadResult = await uploadDocument(formData)
      setUploadProgress(60)

      setAnalyzing(true)
      setUploadProgress(80)
      await detectPlagiarism(uploadResult.submission_id)
      setUploadProgress(100)

      setTimeout(() => navigate(`/analysis/${uploadResult.submission_id}`), 400)
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.')
      setUploadProgress(0)
    } finally {
      setUploading(false)
      setAnalyzing(false)
    }
  }

  const canSubmit = file && form.studentName && !uploading

  return (
    <div>
      <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Upload Assignment</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-6 flex items-start gap-2">
          <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
          <div className="flex-1"><p className="font-medium">Error</p><p className="text-sm">{error}</p></div>
          <button onClick={() => setError(null)}><X size={18} /></button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: drop zone + form */}
        <div className="lg:col-span-2 space-y-6">

          {/* Drop zone */}
          <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Document Upload</h3>
            <div
              className={`border-2 border-dashed rounded-lg p-10 text-center transition ${
                dragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30' : 'border-gray-300 dark:border-gray-600'
              }`}
              onDragEnter={handleDrag} onDragLeave={handleDrag}
              onDragOver={handleDrag} onDrop={handleDrop}
            >
              {file
                ? <FileText className="mx-auto mb-3 text-blue-500" size={48} />
                : <UploadIcon className="mx-auto mb-3 text-gray-400" size={48} />
              }
              <p className="text-gray-600 dark:text-gray-400 mb-1 font-medium">
                {file ? file.name : 'Drag and drop or click to upload'}
              </p>
              {file ? (
                <div className="mt-2">
                  <p className="text-sm text-gray-500 dark:text-gray-400">{(file.size / 1024).toFixed(1)} KB</p>
                  <button onClick={() => setFile(null)} className="text-red-500 hover:text-red-700 text-sm mt-1">Remove</button>
                </div>
              ) : (
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">PDF, DOCX, TXT — max 10 MB</p>
              )}
              <input type="file" accept=".pdf,.docx,.txt" onChange={(e) => e.target.files?.[0] && validateAndSetFile(e.target.files[0])}
                className="hidden" id="file-upload" disabled={uploading} />
              <label htmlFor="file-upload"
                className={`mt-4 px-5 py-2 rounded-lg inline-block text-sm font-medium transition cursor-pointer ${
                  uploading ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}>
                Choose File
              </label>
            </div>

            {uploading && (
              <div className="mt-4">
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 text-center">
                  {analyzing ? 'Analyzing document...' : 'Uploading...'}
                </p>
              </div>
            )}
          </div>

          {/* Student Info */}
          <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-5 text-gray-900 dark:text-white flex items-center gap-2">
              <User size={20} className="text-blue-500" />
              Student Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Student Name */}
              <div className="md:col-span-2">
                <label className={labelClass}>
                  Student Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="text" value={form.studentName} onChange={set('studentName')}
                    placeholder="e.g. Anubhav Kumar"
                    className={`${inputClass} pl-9`} />
                </div>
              </div>

              {/* Registration No */}
              <div>
                <label className={labelClass}>
                  Registration No <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Hash size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="text" value={form.registrationNo} onChange={set('registrationNo')}
                    placeholder="e.g. 2021CS001"
                    className={`${inputClass} pl-9`} />
                </div>
              </div>

              {/* Section */}
              <div>
                <label className={labelClass}>Section</label>
                <div className="relative">
                  <Users size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <select value={form.section} onChange={set('section')}
                    className={`${inputClass} pl-9`}>
                    <option value="">Select section</option>
                    {['A', 'B', 'C', 'D', 'E', 'F'].map(s => (
                      <option key={s} value={s}>Section {s}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className={labelClass}>Subject / Course</label>
                <div className="relative">
                  <BookOpen size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="text" value={form.subject} onChange={set('subject')}
                    placeholder="e.g. Machine Learning"
                    className={`${inputClass} pl-9`} />
                </div>
              </div>

              {/* Batch ID */}
              <div>
                <label className={labelClass}>Batch ID</label>
                <div className="relative">
                  <Hash size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="text" value={form.batchId} onChange={set('batchId')}
                    placeholder="e.g. CS101-2024"
                    className={`${inputClass} pl-9`} />
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  Group submissions for network analysis
                </p>
              </div>
            </div>

            <button onClick={handleUpload} disabled={!canSubmit}
              className={`mt-6 w-full py-3 rounded-lg font-medium transition flex items-center justify-center gap-2 ${
                !canSubmit ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                           : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}>
              {uploading
                ? <><Loader className="animate-spin" size={20} /> {analyzing ? 'Analyzing...' : 'Uploading...'}</>
                : <><UploadIcon size={20} /> Upload &amp; Analyze</>
              }
            </button>
          </div>
        </div>

        {/* Right: info panel */}
        <div className="space-y-5">
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-5 rounded-lg">
            <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-3">Detection Features</h4>
            <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-300">
              {['3-layer cascade detection', 'Semantic similarity analysis',
                'Paraphrase detection', '50+ language support',
                'Source credibility ranking', 'AI rewrite suggestions'].map(f => (
                <li key={f} className="flex items-start gap-2">
                  <CheckCircle size={15} className="mt-0.5 flex-shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-5 rounded-lg">
            <h4 className="font-semibold text-green-900 dark:text-green-300 mb-2">Analysis Time</h4>
            <p className="text-sm text-green-800 dark:text-green-300">
              Average: <span className="font-bold">2–5 seconds</span>
            </p>
            <p className="text-xs text-green-600 dark:text-green-400 mt-1">Embedding cache gives 80–90% speedup</p>
          </div>

          <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 p-5 rounded-lg">
            <h4 className="font-semibold text-purple-900 dark:text-purple-300 mb-2">Batch Analysis</h4>
            <p className="text-sm text-purple-800 dark:text-purple-300 mb-2">
              Same Batch ID across uploads enables:
            </p>
            <ul className="space-y-1 text-sm text-purple-700 dark:text-purple-400">
              <li>• Student-to-student comparison</li>
              <li>• Network graph visualization</li>
              <li>• Collaboration ring detection</li>
            </ul>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-5 rounded-lg">
            <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">Required Fields</h4>
            <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
              <li className="flex items-center gap-2">
                <span className="text-red-500 font-bold">*</span> Student Name
              </li>
              <li className="flex items-center gap-2">
                <span className="text-red-500 font-bold">*</span> Registration No
              </li>
              <li className="flex items-center gap-2">
                <span className="text-gray-400">○</span> Section, Subject, Batch ID (optional)
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
