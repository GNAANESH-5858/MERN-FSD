import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { getErrorList, getErrorMessage } from '../api/axiosClient'
import { validateRegisterForm } from '../utils/validators'

const initialValues = { name: '', email: '', password: '', age: '' }

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState(initialValues)
  const [fieldErrors, setFieldErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [serverErrorList, setServerErrorList] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const busy = useRef(false)

  const handleChange = (event) => {
    setValues({ ...values, [event.target.name]: event.target.value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (busy.current) return

    setServerError('')
    setServerErrorList([])

    const errors = validateRegisterForm(values)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    busy.current = true
    setSubmitting(true)
    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        age: Number(values.age),
      })
      navigate('/login', {
        replace: true,
        state: { notice: 'Registration successful. Please log in.' },
      })
    } catch (error) {
      setServerError(getErrorMessage(error))
      setServerErrorList(getErrorList(error))
    } finally {
      busy.current = false
      setSubmitting(false)
    }
  }

  return (
    <main className="card">
      <h1>Register</h1>

      {serverError && (
        <div className="alert error" role="alert">
          <p>{serverError}</p>
          {serverErrorList.length > 0 && (
            <ul>
              {serverErrorList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" value={values.name} onChange={handleChange} />
        {fieldErrors.name && <p className="field-error">{fieldErrors.name}</p>}

        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={values.email} onChange={handleChange} />
        {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}

        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          value={values.password}
          onChange={handleChange}
        />
        {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}

        <label htmlFor="age">Age</label>
        <input id="age" name="age" type="number" value={values.age} onChange={handleChange} />
        {fieldErrors.age && <p className="field-error">{fieldErrors.age}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Please wait...' : 'Register'}
        </button>
      </form>

      <p>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </main>
  )
}
