import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getMe, loginUser, logoutUser, registerUser } from '../api/authApi'
import { setUnauthorizedHandler } from '../api/axiosClient'

const AuthContext = createContext(null)

const SESSION_EXPIRED_MESSAGE = 'Session expired. Please log in again.'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')
  const [notice, setNotice] = useState('')

  const clearSession = useCallback(() => {
    setUser(null)
    setStatus('guest')
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession()
      setNotice(SESSION_EXPIRED_MESSAGE)
    })
    return () => setUnauthorizedHandler(null)
  }, [clearSession])

  useEffect(() => {
    let active = true
    getMe({ initial: true })
      .then((result) => {
        if (!active) return
        setUser(result.data)
        setStatus('authenticated')
      })
      .catch(() => {
        if (!active) return
        clearSession()
      })
    return () => {
      active = false
    }
  }, [clearSession])

  const register = useCallback((values) => registerUser(values), [])

  const login = useCallback(async (values) => {
    const result = await loginUser(values)
    setNotice('')
    setUser(result.data)
    setStatus('authenticated')
    return result
  }, [])

  const logout = useCallback(async () => {
    await logoutUser().catch(() => null)
    setNotice('')
    clearSession()
  }, [clearSession])

  const reloadProfile = useCallback(async () => {
    const result = await getMe()
    setUser(result.data)
    return result
  }, [])

  const clearNotice = useCallback(() => setNotice(''), [])

  const value = useMemo(
    () => ({ user, status, notice, register, login, logout, reloadProfile, clearNotice }),
    [user, status, notice, register, login, logout, reloadProfile, clearNotice]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
