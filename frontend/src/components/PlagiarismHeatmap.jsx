import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip)

export default function PlagiarismHeatmap({ sections = [] }) {
  const displaySections = sections.length > 0 ? sections : []

  if (displaySections.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
        <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Section-wise Analysis</h3>
        <p className="text-gray-500 dark:text-gray-400 text-center py-8">No section data available</p>
      </div>
    )
  }

  const getColor = (score) => {
    if (score > 50) return '#ef4444'
    if (score > 20) return '#f59e0b'
    return '#22c55e'
  }

  const data = {
    labels: displaySections.map(s => s.name),
    datasets: [{
      label: 'Plagiarism %',
      data: displaySections.map(s => s.score),
      backgroundColor: displaySections.map(s => getColor(s.score)),
      borderRadius: 4,
    }]
  }

  const options = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `${context.parsed.x}% similarity`
        }
      }
    },
    scales: {
      x: {
        beginAtZero: true,
        max: 100,
        ticks: {
          callback: (value) => value + '%'
        }
      }
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-xl font-semibold mb-4">Section-wise Analysis</h3>
      
      <div className="mb-4 flex gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-500 rounded"></div>
          <span>Safe (&lt;20%)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-orange-500 rounded"></div>
          <span>Caution (20-50%)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-500 rounded"></div>
          <span>High Risk (&gt;50%)</span>
        </div>
      </div>

      <div style={{ height: '300px' }}>
        <Bar data={data} options={options} />
      </div>

      <div className="mt-4 space-y-2">
        {displaySections.map((section, idx) => (
          <div key={idx} className="flex justify-between items-center text-sm">
            <span className="font-medium dark:text-gray-200">{section.name}</span>
            <span className={`px-2 py-1 rounded ${
              section.score > 50 ? 'bg-red-100 text-red-800' :
              section.score > 20 ? 'bg-orange-100 text-orange-800' :
              'bg-green-100 text-green-800'
            }`}>
              {section.score}% - {section.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
