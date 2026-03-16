import { Loader } from 'lucide-react'

export default function LoadingSpinner({ message = 'Loading...', size = 'large' }) {
  const sizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-8 h-8',
    large: 'w-12 h-12'
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <Loader className={`${sizeClasses[size]} text-blue-600 animate-spin`} />
      <p className="mt-4 text-gray-600">{message}</p>
    </div>
  )
}
