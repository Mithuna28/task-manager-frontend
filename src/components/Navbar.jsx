import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/authContext.js'

function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()

  return (
    <header className="navbar">
      <NavLink className="brand" to="/tasks">
        Task Manager
      </NavLink>
      <nav aria-label="Main navigation">
        <NavLink to="/tasks">Tasks</NavLink>
        {isAuthenticated ? (
          <>
            <NavLink to="/tasks/new">Create task</NavLink>
            <span className="navbar-user">{user.username}</span>
            <button className="navbar-logout" type="button" onClick={logout}>
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </nav>
    </header>
  )
}

export default Navbar
