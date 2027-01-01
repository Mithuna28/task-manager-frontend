import { useCallback, useMemo, useState } from 'react'
import { apiRequest } from '../services/api.js'
import { AUTH_TOKEN_KEY, AUTH_USER_KEY, AuthContext } from './authContext.js'

function getStoredAuth() {
  const token = localStorage.getItem(AUTH_TOKEN_KEY)
  const serializedUser = localStorage.getItem(AUTH_USER_KEY)

  if (!token || !serializedUser) {
    localStorage.removeItem(AUTH_TOKEN_KEY)
    localStorage.removeItem(AUTH_USER_KEY)
    return { token: null, user: null }
  }

  try {
    return { token, user: JSON.parse(serializedUser) }
  } catch {
    localStorage.removeItem(AUTH_TOKEN_KEY)
    localStorage.removeItem(AUTH_USER_KEY)
    return { token: null, user: null }
  }
}

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(getStoredAuth)

  const login = useCallback(async (email, password) => {
    const result = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })

    if (!result?.token || !result?.user) {
      throw new Error('The server returned an invalid login response.')
    }

    localStorage.setItem(AUTH_TOKEN_KEY, result.token)
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(result.user))
    setAuthState({ token: result.token, user: result.user })
    return result.user
  }, [])

  const register = useCallback(async (username, email, password) => {
    return apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    })
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY)
    localStorage.removeItem(AUTH_USER_KEY)
    setAuthState({ token: null, user: null })
  }, [])

  const value = useMemo(
    () => ({
      user: authState.user,
      isAuthenticated: Boolean(authState.token && authState.user),
      login,
      register,
      logout,
    }),
    [authState, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
