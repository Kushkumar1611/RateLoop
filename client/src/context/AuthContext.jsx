
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

import api from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Restore login session
  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem('rateloop_token')

      if (!token) {
        setLoading(false)
        return
      }

      try {
        const response = await api.get('/auth/me')
        setUser(response.data.user)
      } catch {
        localStorage.removeItem('rateloop_token')
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    verifySession()
  }, [])

  // Login
  const login = async (credentials) => {
    const response = await api.post('/auth/login', credentials)

    if (!response.data.token) {
      throw new Error('Login failed: authentication token was not received.')
    }

    localStorage.setItem('rateloop_token', response.data.token)
    setUser(response.data.user)

    return response.data.user
  }

  // Owner registration
  const register = async (details) => {
    const response = await api.post('/auth/register', details)
    return response.data
  }

  // Synchronize updated account information
  const updateUser = (updatedUser) => {
    setUser((currentUser) => {
      if (!currentUser) return currentUser

      return {
        ...currentUser,
        ...updatedUser,
        id: updatedUser.id || updatedUser._id || currentUser.id,
      }
    })
  }

  // Logout
  const logout = () => {
    localStorage.removeItem('rateloop_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    )
  }

  return context
}
