import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import PatientDashboard from './pages/PatientDashboard'
import AdminPanel from './pages/AdminPanel'
import DoctorDashboard from './pages/DoctorDashboard'
import HomecareDashboard from './pages/HomecareDashboard'
import LabDashboard from './pages/LabDashboard'

// Public Pages
import PublicLayout from './components/PublicLayout'
import HomePage from './pages/public/HomePage'
import DoctorDirectory from './pages/public/DoctorDirectory'
import LabDirectory from './pages/public/LabDirectory'
import HomecareDirectory from './pages/public/HomecareDirectory'
import DoctorProfile from './pages/public/DoctorProfile'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Website Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/doctors" element={<DoctorDirectory />} />
            <Route path="/doctor/:id" element={<DoctorProfile />} />
            <Route path="/laboratories" element={<LabDirectory />} />
            <Route path="/homecare" element={<HomecareDirectory />} />
          </Route>

          {/* Auth Routes */}
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Dashboard Routes */}
          <Route path="/patient" element={<ProtectedRoute role="patient"><PatientDashboard /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminPanel /></ProtectedRoute>} />
          <Route path="/doctor" element={<ProtectedRoute role="doctor"><DoctorDashboard /></ProtectedRoute>} />
          <Route path="/homecare" element={<ProtectedRoute role="homecare"><HomecareDashboard /></ProtectedRoute>} />
          <Route path="/lab" element={<ProtectedRoute role="laboratory"><LabDashboard /></ProtectedRoute>} />

          {/* Default redirect to home instead of login */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
