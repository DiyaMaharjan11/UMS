import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { authApi } from '../services/authApi'

const TOKEN_STORAGE_KEY = 'sums-token'
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY)

      if (!token) {
        setUser(null)
        setLoading(false)
        return
      }

      try {
        const response = await authApi.me()
        setUser(response.user)
      } catch (error) {
        console.error('Failed to restore session:', error)
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    restoreSession()
  }, [])

  const login = async ({ email, password }) => {
    try {
      const response = await authApi.login({ email, password })
      const { token, user: userData } = response

      localStorage.setItem(TOKEN_STORAGE_KEY, token)
      setUser(userData)
      return userData
    } catch (error) {
      console.error('Login failed:', error)
      return null
    }
  }

  const signup = async (payload) => {
    try {
      const response = await authApi.signup(payload)
      const { token, user: userData } = response

      localStorage.setItem(TOKEN_STORAGE_KEY, token)
      setUser(userData)
      return userData
    } catch (error) {
      console.error('Signup failed:', error)
      return null
    }
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } catch (error) {
      console.error('Logout request failed:', error)
    } finally {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      setUser(null)
    }
  }

  const value = useMemo(
    () => ({
      user,
      login,
      signup,
      logout,
      isAuthenticated: Boolean(user),
      loading,
    }),
    [user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
