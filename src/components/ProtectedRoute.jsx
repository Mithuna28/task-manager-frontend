import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/authContext.js'

function ProtectedRoute() {
  const auth = useAuth()

  return auth.isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />
}

export default ProtectedRoute
