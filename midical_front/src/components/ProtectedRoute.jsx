import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Shows a spinner while auth state is loading
// Then redirects to /login if not authenticated
export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="spinner" />
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role?.name !== role) return <Navigate to="/" replace />
  return children
}
