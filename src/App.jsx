import { Link, Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import CreateTask from './pages/CreateTask.jsx'
import Dashboard from './pages/Dashboard.jsx'
import EditTask from './pages/EditTask.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import TaskDetails from './pages/TaskDetails.jsx'
import './App.css'

function NotFound() {
  return (
    <main className="page">
      <h1>Page not found</h1>
      <p>The page you requested does not exist.</p>
      <Link to="/tasks">Go to tasks</Link>
    </main>
  )
}

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Navigate to="/tasks" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/tasks" element={<Dashboard />} />
          <Route path="/tasks/new" element={<CreateTask />} />
          <Route path="/tasks/:id/edit" element={<EditTask />} />
          <Route path="/tasks/:id" element={<TaskDetails />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}

export default App
