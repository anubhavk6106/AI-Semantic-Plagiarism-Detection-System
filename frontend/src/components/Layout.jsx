import { Link, useLocation } from 'react-router-dom'
import { Upload, BarChart3, Network, FileText, ArrowLeftRight, Clock, Settings as SettingsIcon, Moon, Sun, Brain, Activity, Sparkles } from 'lucide-react'
import { useTheme } from '../contexts/ThemeContext'

export default function Layout({ children }) {
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()
  
  const isActive = (path) => {
    return location.pathname === path
  }
  
  const linkClass = (path) => {
    return `flex items-center gap-1.5 px-2.5 py-2 rounded-lg transition whitespace-nowrap ${
      isActive(path)
        ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 font-medium'
        : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700'
    }`
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <nav className="bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition flex-shrink-0">
              <FileText className="text-blue-600 dark:text-blue-400" size={24} />
              <h1 className="text-xl font-bold text-gray-900 dark:text-white whitespace-nowrap">
                AI Plagiarism Detector
              </h1>
            </Link>
            <div className="flex gap-1 items-center overflow-x-auto scrollbar-hide">
              <Link to="/" className={linkClass('/')}>
                <BarChart3 size={18} />
                <span className="hidden xl:inline">Dashboard</span>
              </Link>
              <Link to="/upload" className={linkClass('/upload')}>
                <Upload size={18} />
                <span className="hidden xl:inline">Upload</span>
              </Link>
              <Link to="/comparison" className={linkClass('/comparison')}>
                <ArrowLeftRight size={18} />
                <span className="hidden xl:inline">Compare</span>
              </Link>
              <Link to="/history" className={linkClass('/history')}>
                <Clock size={18} />
                <span className="hidden xl:inline">History</span>
              </Link>
              <Link to="/network" className={linkClass('/network')}>
                <Network size={18} />
                <span className="hidden xl:inline">Network</span>
              </Link>
              <Link to="/ai-insights" className={linkClass('/ai-insights')}>
                <Brain size={18} />
                <span className="hidden xl:inline">AI</span>
              </Link>
              <Link to="/live-monitor" className={linkClass('/live-monitor')}>
                <Activity size={18} />
                <span className="hidden xl:inline">Live</span>
              </Link>
              <Link to="/writing-analyzer" className={linkClass('/writing-analyzer')}>
                <Sparkles size={18} />
                <span className="hidden xl:inline">Analyzer</span>
              </Link>
              <Link to="/settings" className={linkClass('/settings')}>
                <SettingsIcon size={18} />
                <span className="hidden xl:inline">Settings</span>
              </Link>
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition flex-shrink-0"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 py-8">
        {children}
      </main>
      <footer className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 dark:from-gray-800 dark:via-gray-900 dark:to-black mt-12">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* About Section */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">
                AI Plagiarism Detector
              </h3>
              <p className="text-sm text-blue-100 dark:text-gray-300 mb-4">
                Advanced semantic plagiarism detection with AI-powered insights, real-time monitoring, and 3-layer cascade detection.
              </p>
              <div className="flex gap-3">
                <a href="https://github.com/anubhavk6106" target="_blank" rel="noopener noreferrer" className="text-blue-100 dark:text-gray-300 hover:text-white transition">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                  </svg>
                </a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-blue-100 dark:text-gray-300 hover:text-white transition">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                  </svg>
                </a>
                <a href="https://www.linkedin.com/in/anubhav-kumar-458a10280/" target="_blank" rel="noopener noreferrer" className="text-blue-100 dark:text-gray-300 hover:text-white transition">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">
                Quick Links
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/" className="text-blue-100 dark:text-gray-300 hover:text-white transition">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/upload" className="text-blue-100 dark:text-gray-300 hover:text-white transition">
                    Upload Document
                  </Link>
                </li>
                <li>
                  <Link to="/ai-insights" className="text-blue-100 dark:text-gray-300 hover:text-white transition">
                    AI Insights
                  </Link>
                </li>
                <li>
                  <Link to="/live-monitor" className="text-blue-100 dark:text-gray-300 hover:text-white transition">
                    Live Monitor
                  </Link>
                </li>
                <li>
                  <Link to="/settings" className="text-blue-100 dark:text-gray-300 hover:text-white transition">
                    Settings
                  </Link>
                </li>
              </ul>
            </div>

            {/* Features */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">
                Features
              </h3>
              <ul className="space-y-2 text-sm text-blue-100 dark:text-gray-300">
                <li>• 3-Layer Detection</li>
                <li>• AI Pattern Recognition</li>
                <li>• Real-time Monitoring</li>
                <li>• Writing Analysis</li>
                <li>• Source Credibility</li>
                <li>• 50+ Languages</li>
              </ul>
            </div>

            {/* Contact Us */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">
                Contact Us
              </h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-blue-200 dark:text-gray-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <a href="mailto:anubhavkumar6106@aiplagiarism.com" className="text-blue-100 dark:text-gray-300 hover:text-white transition">
                    anubhavkumar6106@gmail.com.com
                  </a>
                </li>
                <li className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-blue-200 dark:text-gray-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <a href="tel:+917856567890" className="text-blue-100 dark:text-gray-300 hover:text-white transition">
                    +91 7856 567-890
                  </a>
                </li>
                <li className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-blue-200 dark:text-gray-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-blue-100 dark:text-gray-300">
                    123 AI Street, Tech City<br />
                    CA 94000, Hyderabad, India
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-blue-500 dark:border-gray-700 mt-8 pt-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-sm text-blue-100 dark:text-gray-300 text-center md:text-left">
                © 2026 AI Plagiarism Detector. All rights reserved. | Version 2.0.0
              </p>
              <div className="flex gap-6 text-sm">
                <a href="#" className="text-blue-100 dark:text-gray-300 hover:text-white transition">
                  Privacy Policy
                </a>
                <a href="#" className="text-blue-100 dark:text-gray-300 hover:text-white transition">
                  Terms of Service
                </a>
                <a href="#" className="text-blue-100 dark:text-gray-300 hover:text-white transition">
                  Documentation
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
