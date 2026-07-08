import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import LandingPage from './pages/LandingPage';
import DashboardLayout from './pages/DashboardLayout';
import Overview from './pages/Overview';
import TrackedLinks from './pages/TrackedLinks';
import Sessions from './pages/Sessions';
import Settings from './pages/Settings';

function App() {
  return (
    <AuthProvider>
      {/* Configure basename to match Vite's base config for GH pages */}
      <Router basename="/tracker">
        <Toaster position="top-right" toastOptions={{ className: 'glass text-textMain' }} />
        <Routes>
          {/* Public Locked Landing Route */}
          <Route path="/" element={<LandingPage />} />

          {/* Protected Dashboard Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/overview" element={<Overview />} />
              <Route path="/links" element={<TrackedLinks />} />
              <Route path="/sessions" element={<Sessions />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
