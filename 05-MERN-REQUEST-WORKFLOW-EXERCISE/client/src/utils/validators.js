const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/

export const validateName = (name) => {
  if (!name.trim()) return 'Name is required'
  return ''
}

export const validateEmail = (email) => {
  if (!email.trim()) return 'Email is required'
  if (!EMAIL_REGEX.test(email.trim())) return 'Please enter a valid email address'
  return ''
}

export const validatePassword = (password) => {
  if (!password) return 'Password is required'
  if (!PASSWORD_REGEX.test(password)) {
    return 'Password must be at least 8 characters and include an uppercase letter, a lowercase letter and a special character'
  }
  return ''
}

export const validateLoginPassword = (password) => {
  if (!password) return 'Password is required'
  return ''
}

export const validateAge = (age) => {
  if (String(age).trim() === '') return 'Age is required'
  const value = Number(age)
  if (!Number.isInteger(value)) return 'Age must be a whole number'
  if (value < 18) return 'Age must be 18 or above'
  return ''
}

const removeEmpty = (errors) =>
  Object.fromEntries(Object.entries(errors).filter(([, message]) => message))

export const validateRegisterForm = ({ name, email, password, age }) =>
  removeEmpty({
    name: validateName(name),
    email: validateEmail(email),
    password: validatePassword(password),
    age: validateAge(age),
  })

export const validateLoginForm = ({ email, password }) =>
  removeEmpty({
    email: validateEmail(email),
    password: validateLoginPassword(password),
  })

export const LOAN_TYPES = ['HOME', 'PERSONAL', 'EDUCATION', 'VEHICLE']

const isBlank = (value) => String(value ?? '').trim() === ''

export const validateLoanType = (loanType) => {
  if (isBlank(loanType)) return 'Loan type is required'
  if (!LOAN_TYPES.includes(loanType)) return 'Loan type must be one of HOME, PERSONAL, EDUCATION, VEHICLE'
  return ''
}

export const validateAmount = (amount) => {
  if (isBlank(amount)) return 'Amount is required'
  const value = Number(amount)
  if (!Number.isFinite(value) || value < 10000 || value > 10000000) {
    return 'Amount must be between 10,000 and 10,000,000'
  }
  return ''
}

export const validateTenure = (tenureMonths) => {
  if (isBlank(tenureMonths)) return 'Tenure in months is required'
  const value = Number(tenureMonths)
  if (!Number.isInteger(value) || value < 6 || value > 360) {
    return 'Tenure must be a whole number from 6 to 360 months'
  }
  return ''
}

export const validatePurpose = (purpose) => {
  const value = String(purpose ?? '').trim()
  if (!value) return 'Purpose is required'
  if (value.length < 10 || value.length > 200) return 'Purpose must be between 10 and 200 characters'
  return ''
}

export const validateRemarks = (remarks, { required = false } = {}) => {
  const value = String(remarks ?? '').trim()
  if (required && !value) return 'Remarks are required when rejecting a request'
  if (value.length > 300) return 'Remarks cannot exceed 300 characters'
  return ''
}

export const validateRequestForm = ({ loanType, amount, tenureMonths, purpose }) =>
  removeEmpty({
    loanType: validateLoanType(loanType),
    amount: validateAmount(amount),
    tenureMonths: validateTenure(tenureMonths),
    purpose: validatePurpose(purpose),
  })

export const toRequestPayload = ({ loanType, amount, tenureMonths, purpose }) => ({
  loanType,
  amount: Number(amount),
  tenureMonths: Number(tenureMonths),
  purpose: purpose.trim(),
})
