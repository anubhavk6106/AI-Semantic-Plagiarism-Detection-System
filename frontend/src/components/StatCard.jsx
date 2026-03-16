export default function StatCard({ title, value, icon: Icon, color = 'blue', trend }) {
  const colorClasses = {
    blue: 'text-blue-500 bg-blue-100 dark:bg-blue-900',
    red: 'text-red-500 bg-red-100 dark:bg-red-900',
    green: 'text-green-500 bg-green-100 dark:bg-green-900',
    orange: 'text-orange-500 bg-orange-100 dark:bg-orange-900'
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow hover:shadow-lg transition animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</h3>
          <p className="text-3xl font-bold mt-2 dark:text-white">{value}</p>
          {trend && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{trend}</p>
          )}
        </div>
        <div className={`p-3 rounded-full ${colorClasses[color]}`}>
          <Icon size={32} />
        </div>
      </div>
    </div>
  )
}
