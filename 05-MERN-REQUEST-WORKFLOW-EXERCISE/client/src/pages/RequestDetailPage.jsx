import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { useAuth } from '../context/AuthContext'
import {
  cancelRequest,
  decideRequest,
  discardRequest,
  getRequest,
  submitRequest,
  updateRequest,
} from '../api/requestApi'
import { getErrorList, getErrorMessage } from '../api/axiosClient'
import StatusBadge from '../components/StatusBadge'
import ConfirmInline from '../components/ConfirmInline'
import Message from '../components/Message'
import Loading from '../components/Loading'
import RequestForm from '../components/RequestForm'
import { formatAmount, formatDate } from '../utils/format'
import { toRequestPayload, validateRemarks } from '../utils/validators'

const CONFIRM_QUESTIONS = {
  submit: 'Submit this request? After submitting you cannot edit.',
  discard: 'Discard this draft? It will no longer be visible.',
  cancel: 'Cancel this request? This cannot be undone.',
  approve: 'Approve this request?',
  reject: 'Reject this request?',
}

const CONFIRM_LABELS = {
  submit: 'Yes, submit',
  discard: 'Yes, discard',
  cancel: 'Yes, cancel request',
  approve: 'Yes, approve',
  reject: 'Yes, reject',
}

export default function RequestDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [request, setRequest] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [mode, setMode] = useState('view')
  const [action, setAction] = useState({ name: '', state: 'idle' })
  const [message, setMessage] = useState({
    type: 'success',
    text: location.state?.notice || '',
    list: [],
  })
  const [remarks, setRemarks] = useState('')
  const [remarksError, setRemarksError] = useState('')
  const running = useRef(false)

  const fetchRequest = useCallback(async () => {
    try {
      const result = await getRequest(id)
      setRequest(result.data)
      setLoadError(null)
    } catch (err) {
      if (err.response?.status === 401) return
      setRequest(null)
      setLoadError({ status: err.response?.status, text: getErrorMessage(err) })
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    setLoading(true)
    fetchRequest()
  }, [fetchRequest])

  const runAction = async (name, call, onSuccess) => {
    if (running.current) return
    running.current = true
    setAction({ name, state: 'running' })
    setMessage({ type: 'success', text: '', list: [] })
    try {
      const result = await call()
      setAction({ name, state: 'done' })
      if (onSuccess) {
        onSuccess(result)
        return
      }
      setMessage({ type: 'success', text: result.message, list: [] })
      setMode('view')
      setRemarks('')
      await fetchRequest()
    } catch (err) {
      setAction({ name, state: 'failed' })
      const status = err.response?.status
      if (status === 401) return
      setMessage({ type: 'error', text: getErrorMessage(err), list: getErrorList(err) })
      if (status === 409 || status === 404) {
        setMode('view')
        await fetchRequest()
      } else if (name !== 'edit') {
        setMode('view')
      }
    } finally {
      running.current = false
    }
  }

  if (loading) {
    return <Loading text="Loading request..." />
  }

  if (loadError) {
    return (
      <main className="card">
        <h1>Loan request</h1>
        <Message type="error" text={loadError.text} />
        <Link to="/requests">Back to requests</Link>
      </main>
    )
  }

  if (!request) return null

  const ownerId = request.user?._id ?? request.user
  const isOwner = user.role === 'USER' && String(ownerId) === String(user._id)
  const isAdmin = user.role === 'ADMIN'
  const busy = action.state === 'running'
  const busyWith = (name) => busy && action.name === name

  const canEditDraft = isOwner && request.status === 'DRAFT'
  const canCancel = isOwner && request.status === 'PENDING'
  const canDecide = isAdmin && request.status === 'PENDING'

  const openConfirm = (name) => {
    setMessage({ type: 'success', text: '', list: [] })
    setRemarksError('')
    if (name === 'reject' || name === 'approve') {
      const error = validateRemarks(remarks, { required: name === 'reject' })
      if (error) {
        setRemarksError(error)
        return
      }
    }
    setMode(`confirm-${name}`)
  }

  const confirmCalls = {
    submit: () => runAction('submit', () => submitRequest(request._id)),
    discard: () =>
      runAction('discard', () => discardRequest(request._id), () =>
        navigate('/requests', { replace: true, state: { notice: 'Draft discarded.' } })
      ),
    cancel: () => runAction('cancel', () => cancelRequest(request._id)),
    approve: () => runAction('approve', () => decideRequest(request._id, { status: 'APPROVED', remarks })),
    reject: () => runAction('reject', () => decideRequest(request._id, { status: 'REJECTED', remarks })),
  }

  const confirming = mode.startsWith('confirm-') ? mode.replace('confirm-', '') : ''

  return (
    <main className="card wide">
      <div className="page-header">
        <h1>
          Loan request <StatusBadge status={request.status} />
        </h1>
        <Link to="/requests">Back to requests</Link>
      </div>

      <Message type={message.type} text={message.text} list={message.list} />

      {mode === 'edit' ? (
        <RequestForm
          initialValues={request}
          submitLabel="Save changes"
          busy={busyWith('edit')}
          onSubmit={(values) => runAction('edit', () => updateRequest(request._id, toRequestPayload(values)))}
          onCancel={() => setMode('view')}
        />
      ) : (
        <dl className="details">
          {isAdmin && (
            <>
              <dt>Requester</dt>
              <dd>
                {request.user?.name} ({request.user?.email})
              </dd>
            </>
          )}
          <dt>Loan type</dt>
          <dd>{request.loanType}</dd>
          <dt>Amount</dt>
          <dd>{formatAmount(request.amount)}</dd>
          <dt>Tenure</dt>
          <dd>{request.tenureMonths} months</dd>
          <dt>Purpose</dt>
          <dd>{request.purpose}</dd>
          <dt>Status</dt>
          <dd>
            <StatusBadge status={request.status} />
          </dd>
          <dt>Created</dt>
          <dd>{formatDate(request.createdAt)}</dd>
          <dt>Submitted</dt>
          <dd>{formatDate(request.submittedAt)}</dd>
          <dt>Reviewed by</dt>
          <dd>{request.reviewedBy?.name || '-'}</dd>
          <dt>Reviewed at</dt>
          <dd>{formatDate(request.reviewedAt)}</dd>
          <dt>Remarks</dt>
          <dd>{request.remarks || '-'}</dd>
        </dl>
      )}

      {confirming && (
        <ConfirmInline
          question={CONFIRM_QUESTIONS[confirming]}
          confirmLabel={CONFIRM_LABELS[confirming]}
          busy={busyWith(confirming)}
          onConfirm={confirmCalls[confirming]}
          onCancel={() => setMode('view')}
        />
      )}

      {mode === 'view' && canEditDraft && (
        <div className="actions">
          <button type="button" onClick={() => setMode('edit')} disabled={busy}>
            Edit
          </button>
          <button type="button" onClick={() => openConfirm('submit')} disabled={busy}>
            Submit
          </button>
          <button type="button" className="danger" onClick={() => openConfirm('discard')} disabled={busy}>
            Discard
          </button>
        </div>
      )}

      {mode === 'view' && canCancel && (
        <div className="actions">
          <button type="button" className="danger" onClick={() => openConfirm('cancel')} disabled={busy}>
            Cancel request
          </button>
        </div>
      )}

      {canDecide && mode !== 'edit' && (
        <div className="decision">
          <label htmlFor="remarks">Remarks (required to reject, maximum 300 characters)</label>
          <textarea
            id="remarks"
            rows="3"
            maxLength={300}
            value={remarks}
            disabled={busy || Boolean(confirming)}
            onChange={(event) => {
              setRemarks(event.target.value)
              setRemarksError('')
            }}
          />
          <small>{remarks.length}/300</small>
          {remarksError && <p className="field-error">{remarksError}</p>}
          {mode === 'view' && (
            <div className="actions">
              <button type="button" className="approve" onClick={() => openConfirm('approve')} disabled={busy}>
                Approve
              </button>
              <button type="button" className="danger" onClick={() => openConfirm('reject')} disabled={busy}>
                Reject
              </button>
            </div>
          )}
        </div>
      )}
    </main>
  )
}
