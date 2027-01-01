import { AUTH_TOKEN_KEY } from '../context/authContext.js'

const API_BASE_URL = import.meta.env.DEV
  ? ''
  : import.meta.env.VITE_API_BASE_URL || 'https://task-manager-api-5z6c.onrender.com'

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers)
  const token = localStorage.getItem(AUTH_TOKEN_KEY)

  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    })
  } catch {
    throw new Error('Unable to connect to the server. Check that the backend is running and try again.')
  }

  if (response.status === 204) {
    return null
  }

  const responseText = await response.text()
  let result = null

  if (responseText) {
    try {
      result = JSON.parse(responseText)
    } catch {
      result = responseText
    }
  }

  if (!response.ok) {
    const validationErrors = Array.isArray(result?.errors)
      ? result.errors.map((error) => error.msg).filter(Boolean).join(' ')
      : ''
    const message = result?.error || result?.message || validationErrors || result

    throw new Error(
      typeof message === 'string' && message
        ? message
        : `The request failed with status ${response.status}.`,
    )
  }

  return result
}
