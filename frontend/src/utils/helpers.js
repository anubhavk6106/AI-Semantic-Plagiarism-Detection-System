// Format file size
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

// Format date to relative time
export const getTimeAgo = (dateString) => {
  const date = new Date(dateString)
  const now = new Date()
  const seconds = Math.floor((now - date) / 1000)
  
  if (seconds < 60) return 'Just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`
  return date.toLocaleDateString()
}

// Get score color class
export const getScoreColor = (score) => {
  if (score > 70) return 'text-red-600'
  if (score > 40) return 'text-orange-600'
  return 'text-green-600'
}

// Get status from score
export const getStatus = (score) => {
  if (score > 70) return 'Flagged'
  if (score > 40) return 'Review'
  return 'Clean'
}

// Get status color class
export const getStatusColor = (status) => {
  if (status === 'Clean') return 'bg-green-100 text-green-800'
  if (status === 'Flagged') return 'bg-red-100 text-red-800'
  return 'bg-orange-100 text-orange-800'
}

// Validate file type
export const isValidFileType = (filename) => {
  const validExtensions = ['.pdf', '.docx', '.txt']
  const extension = filename.substring(filename.lastIndexOf('.')).toLowerCase()
  return validExtensions.includes(extension)
}

// Validate file size (max 10MB)
export const isValidFileSize = (size) => {
  const maxSize = 10 * 1024 * 1024 // 10MB
  return size <= maxSize
}

// Download blob as file
export const downloadBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}

// Truncate text
export const truncateText = (text, maxLength = 100) => {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}
