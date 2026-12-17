import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { getAllRequests, getMyRequests } from '../api/requestApi'
import { getErrorMessage } from '../api/axiosClient'
import StatusBadge from '../components/StatusBadge'
import Message from '../components/Message'
import Loading from '../components/Loading'
import { formatAmount, formatDay } from '../utils/format'

const USER_STATUSES = ['DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']
const ADMIN_STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']

export default function RequestsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isAdmin = user.role === 'ADMIN'
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('ALL')
  const notice = location.state?.notice

  const fetchRequests = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = isAdmin ? await getAllRequests() : await getMyRequests()
      setRequests(result.data)
    } catch (err) {
      if (err.response?.status !== 401) {
        setError(getErrorMessage(err))
      }
    } finally {
      setLoading(false)
    }
  }, [isAdmin])

  useEffect(() => {
    fetchRequests()
  }, [fetchRequests])

  const statuses = isAdmin ? ADMIN_STATUSES : USER_STATUSES
  const visible = filter === 'ALL' ? requests : requests.filter((item) => item.status === filter)

  return (
    <main className="card wide">
      <div className="page-header">
        <h1>{isAdmin ? 'All loan requests' : 'My loan requests'}</h1>
        <div className="actions">
          <Link to="/dashboard">Dashboard</Link>
          {!isAdmin && (
            <Link className="button-link" to="/requests/new">
              New request
            </Link>
          )}
        </div>
      </div>

      <Message type="success" text={notice} />

      <label htmlFor="statusFilter">Status</label>
      <select id="statusFilter" value={filter} onChange={(event) => setFilter(event.target.value)}>
        <option value="ALL">All</option>
        {statuses.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>

      {loading && <Loading text="Loading requests..." />}
      {!loading && error && <Message type="error" text={error} />}
      {!loading && !error && requests.length === 0 && <p className="empty">No requests yet.</p>}
      {!loading && !error && requests.length > 0 && visible.length === 0 && (
        <p className="empty">No requests with this status.</p>
      )}

      {!loading && !error && visible.length > 0 && (
        <table>
          <thead>
            <tr>
              {isAdmin && <th>Requester</th>}
              <th>Loan type</th>
              <th>Amount</th>
              <th>Tenure</th>
              <th>Status</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => (
              <tr key={item._id} className="clickable" onClick={() => navigate(`/requests/${item._id}`)}>
                {isAdmin && (
                  <td>
                    {item.user?.name}
                    <br />
                    <small>{item.user?.email}</small>
                  </td>
                )}
                <td>
                  <Link to={`/requests/${item._id}`} onClick={(event) => event.stopPropagation()}>
                    {item.loanType}
                  </Link>
                </td>
                <td>{formatAmount(item.amount)}</td>
                <td>{item.tenureMonths} months</td>
                <td>
                  <StatusBadge status={item.status} />
                </td>
                <td>{formatDay(item.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  )
}
