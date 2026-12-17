import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { createRequest } from '../api/requestApi'
import { getErrorList, getErrorMessage } from '../api/axiosClient'
import RequestForm from '../components/RequestForm'
import Message from '../components/Message'
import { toRequestPayload } from '../utils/validators'

export default function RequestNewPage() {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState({ text: '', list: [] })
  const running = useRef(false)

  const handleSubmit = async (values) => {
    if (running.current) return
    running.current = true
    setBusy(true)
    setError({ text: '', list: [] })
    try {
      const result = await createRequest(toRequestPayload(values))
      navigate(`/requests/${result.data._id}`, {
        replace: true,
        state: { notice: 'Draft saved. Submit it when you are ready.' },
      })
    } catch (err) {
      if (err.response?.status !== 401) {
        setError({ text: getErrorMessage(err), list: getErrorList(err) })
      }
    } finally {
      running.current = false
      setBusy(false)
    }
  }

  return (
    <main className="card">
      <div className="page-header">
        <h1>New loan request</h1>
        <Link to="/requests">Back to requests</Link>
      </div>
      <Message type="error" text={error.text} list={error.list} />
      <RequestForm submitLabel="Save as draft" busy={busy} onSubmit={handleSubmit} />
    </main>
  )
}
