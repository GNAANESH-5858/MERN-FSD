import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/axiosClient'
import Message from '../components/Message'

export default function DashboardPage() {
  const { user, logout, reloadProfile } = useAuth()
  const navigate = useNavigate()
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [reloading, setReloading] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  if (!user) return null

  const heading = user.role === 'ADMIN' ? 'Admin Dashboard' : 'Customer Dashboard'

  const handleReload = async () => {
    setMessage('')
    setError('')
    setReloading(true)
    try {
      await reloadProfile()
      setMessage('Profile reloaded.')
    } catch (err) {
      if (err.response?.status !== 401) {
        setError(getErrorMessage(err))
      }
    } finally {
      setReloading(false)
    }
  }

  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <main className="card">
      <h1>{heading}</h1>

      <Message type="success" text={message} />
      <Message type="error" text={error} />

      <dl className="details">
        <dt>Name</dt>
        <dd>{user.name}</dd>
        <dt>Email</dt>
        <dd>{user.email}</dd>
        <dt>Age</dt>
        <dd>{user.age}</dd>
        <dt>Role</dt>
        <dd>{user.role}</dd>
      </dl>

      <p>
        <Link to="/requests">{user.role === 'ADMIN' ? 'Review loan requests' : 'My loan requests'}</Link>
      </p>

      <div className="actions">
        <button type="button" onClick={handleReload} disabled={reloading || loggingOut}>
          {reloading ? 'Please wait...' : 'Reload profile'}
        </button>
        <button type="button" className="secondary" onClick={handleLogout} disabled={loggingOut}>
          {loggingOut ? 'Please wait...' : 'Logout'}
        </button>
      </div>
    </main>
  )
}
