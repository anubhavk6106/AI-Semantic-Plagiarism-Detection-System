import { Upload, Users, BarChart3, Download, RefreshCw, Settings } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function QuickActions() {
  const actions = [
    {
      icon: Upload,
      label: 'Upload Document',
      description: 'Submit new assignment',
      link: '/upload',
      color: 'bg-blue-500 hover:bg-blue-600'
    },
    {
      icon: Users,
      label: 'Compare Students',
      description: 'Side-by-side comparison',
      link: '/comparison',
      color: 'bg-green-500 hover:bg-green-600'
    },
    {
      icon: BarChart3,
      label: 'View Analytics',
      description: 'Detailed statistics',
      link: '/',
      color: 'bg-purple-500 hover:bg-purple-600'
    },
    {
      icon: Download,
      label: 'Bulk Export',
      description: 'Download all reports',
      onClick: () => alert('Bulk export started'),
      color: 'bg-orange-500 hover:bg-orange-600'
    },
    {
      icon: RefreshCw,
      label: 'Refresh Data',
      description: 'Update dashboard',
      onClick: () => window.location.reload(),
      color: 'bg-indigo-500 hover:bg-indigo-600'
    },
    {
      icon: Settings,
      label: 'Settings',
      description: 'Configure thresholds',
      link: '/settings',
      color: 'bg-gray-500 hover:bg-gray-600'
    }
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {actions.map((action, idx) => {
        const Icon = action.icon
        const content = (
          <>
            <div className={`${action.color} text-white p-4 rounded-lg mb-2 transition`}>
              <Icon size={24} className="mx-auto" />
            </div>
            <p className="font-medium text-sm text-center">{action.label}</p>
            <p className="text-xs text-gray-500 text-center">{action.description}</p>
          </>
        )

        if (action.link) {
          return (
            <Link key={idx} to={action.link} className="block hover:scale-105 transition">
              {content}
            </Link>
          )
        }

        return (
          <button key={idx} onClick={action.onClick} className="hover:scale-105 transition">
            {content}
          </button>
        )
      })}
    </div>
  )
}
