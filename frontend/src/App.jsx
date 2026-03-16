import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import Analysis from "./pages/Analysis";
import NetworkGraph from "./pages/NetworkGraph";
import Comparison from "./pages/Comparison";
import History from "./pages/History";
import Settings from "./pages/Settings";
import AIInsights from "./pages/AIInsights";
import LiveMonitor from "./pages/LiveMonitor";
import WritingAnalyzer from "./pages/WritingAnalyzer";
import Layout from "./components/Layout";
import NotFound from "./pages/NotFound";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { NotificationProvider } from "./contexts/NotificationContext";

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <NotificationProvider>
          <BrowserRouter>
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/upload" element={<Upload />} />
                <Route path="/analysis/:id" element={<Analysis />} />
                <Route path="/network" element={<NetworkGraph />} />
                <Route path="/comparison" element={<Comparison />} />
                <Route path="/history" element={<History />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/ai-insights" element={<AIInsights />} />
                <Route path="/live-monitor" element={<LiveMonitor />} />
                <Route path="/writing-analyzer" element={<WritingAnalyzer />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Layout>
          </BrowserRouter>
        </NotificationProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;