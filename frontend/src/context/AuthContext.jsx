import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../services/api'
import { AuthContext } from './AuthContext'
const TOKEN_KEY = 'cardiocare_access_token'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => window.localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(window.localStorage.getItem(TOKEN_KEY)))

  useEffect(() => {
    if (!token) return undefined
    let active = true
    api.get('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => { if (active) setUser(response.data) })
      .catch((error) => {
        if (!active) return
        if (error.status === 401 || error.status === 403) {
          window.localStorage.removeItem(TOKEN_KEY)
          setToken(null)
        }
        setUser(null)
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  const login = useCallback(async (credentials) => {
    const response = await api.post('/api/auth/login', credentials)
    const accessToken = response.data.token
    if (!accessToken || !response.data.user) {
      throw new Error('The server returned an invalid login response.')
    }
    window.localStorage.setItem(TOKEN_KEY, accessToken)
    setToken(accessToken)
    setUser(response.data.user)
    setLoading(false)
  }, [])

  const register = useCallback(async (details) => {
    await api.post('/api/auth/register', details)
    await login({ email: details.email, password: details.password })
  }, [login])

  const logout = useCallback(async ({ notifyServer = true } = {}) => {
    const currentToken = token
    window.localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
    setLoading(false)
    if (currentToken && notifyServer) {
      await api.post('/api/auth/logout', {}, { headers: { Authorization: `Bearer ${currentToken}` } })
    }
  }, [token])

  const value = useMemo(() => ({ token, user, setUser, loading, login, register, logout }), [token, user, loading, login, register, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
