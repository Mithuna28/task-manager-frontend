import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)
export const AUTH_TOKEN_KEY = 'task-manager-token'
export const AUTH_USER_KEY = 'task-manager-user'

export function useAuth() {
  const auth = useContext(AuthContext)

  if (!auth) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return auth
}
