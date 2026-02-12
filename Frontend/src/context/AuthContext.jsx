import { createContext, useState, useContext, useEffect } from 'react'
import api from '../utils/api'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('token'))

  useEffect(() => {
    if (token) {
      fetchUser()
    } else {
      setLoading(false)
    }
  }, [token])

  const fetchUser = async () => {
    try {
      const res = await api.get('/auth/me')
      setUser(res.data.user)
    } catch (error) {
      console.error('Failed to fetch user:', error)
      localStorage.removeItem('token')
      setToken(null)
    } finally {
      setLoading(false)
    }
  }

  /**
   * Standard email/password login
   */
  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password })
      const { token: newToken, user: userData } = res.data
      localStorage.setItem('token', newToken)
      setToken(newToken)
      setUser(userData)
      return { success: true }
    } catch (error) {
      console.error('Login error:', error)
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Login failed',
        field: error.response?.data?.field
      }
    }
  }

  /**
   * Standard email/password registration
   */
  const register = async (username, email, password) => {
    try {
      const res = await api.post('/auth/register', {
        username,
        email,
        password
      })
      const { token: newToken, user: userData } = res.data
      localStorage.setItem('token', newToken)
      setToken(newToken)
      setUser(userData)
      return { success: true }
    } catch (error) {
      console.error('Registration error:', error)
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Registration failed',
        field: error.response?.data?.field,
        status: error.response?.status
      }
    }
  }

  /**
   * Google OAuth login/signup
   * @param {string} credential - Google ID token
   */
  const loginWithGoogle = async (credential) => {
    try {
      const res = await api.post('/auth/google', { credential })
      const { token: newToken, user: userData } = res.data
      localStorage.setItem('token', newToken)
      setToken(newToken)
      setUser(userData)
      return { success: true, user: userData }
    } catch (error) {
      console.error('Google login error:', error)
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Google sign-in failed'
      }
    }
  }

  /**
   * Check if email exists (for real-time validation)
   */
  const checkEmailExists = async (email) => {
    try {
      const res = await api.post('/auth/check-email', { email })
      return res.data.exists
    } catch (error) {
      console.error('Email check error:', error)
      return false
    }
  }

  /**
   * Check if username exists (for real-time validation)
   */
  const checkUsernameExists = async (username) => {
    try {
      const res = await api.post('/auth/check-username', { username })
      return res.data.exists
    } catch (error) {
      console.error('Username check error:', error)
      return false
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      login, 
      register, 
      loginWithGoogle,
      checkEmailExists,
      checkUsernameExists,
      logout 
    }}>
      {children}
    </AuthContext.Provider>
  )
}










