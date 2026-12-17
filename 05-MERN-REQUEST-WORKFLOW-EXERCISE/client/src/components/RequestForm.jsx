import { useState } from 'react'
import { LOAN_TYPES, validateRequestForm } from '../utils/validators'

const emptyValues = { loanType: '', amount: '', tenureMonths: '', purpose: '' }

export default function RequestForm({ initialValues = emptyValues, submitLabel, busy, onSubmit, onCancel }) {
  const [values, setValues] = useState({
    loanType: initialValues.loanType ?? '',
    amount: initialValues.amount ?? '',
    tenureMonths: initialValues.tenureMonths ?? '',
    purpose: initialValues.purpose ?? '',
  })
  const [errors, setErrors] = useState({})

  const handleChange = (event) => {
    setValues({ ...values, [event.target.name]: event.target.value })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (busy) return
    const found = validateRequestForm(values)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    onSubmit(values)
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor="loanType">Loan type</label>
      <select id="loanType" name="loanType" value={values.loanType} onChange={handleChange}>
        <option value="">Select a loan type</option>
        {LOAN_TYPES.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </select>
      {errors.loanType && <p className="field-error">{errors.loanType}</p>}

      <label htmlFor="amount">Amount</label>
      <input id="amount" name="amount" type="number" value={values.amount} onChange={handleChange} />
      {errors.amount && <p className="field-error">{errors.amount}</p>}

      <label htmlFor="tenureMonths">Tenure in months</label>
      <input
        id="tenureMonths"
        name="tenureMonths"
        type="number"
        value={values.tenureMonths}
        onChange={handleChange}
      />
      {errors.tenureMonths && <p className="field-error">{errors.tenureMonths}</p>}

      <label htmlFor="purpose">Purpose</label>
      <textarea id="purpose" name="purpose" rows="3" value={values.purpose} onChange={handleChange} />
      {errors.purpose && <p className="field-error">{errors.purpose}</p>}

      <div className="actions">
        <button type="submit" disabled={busy}>
          {busy ? 'Please wait...' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
