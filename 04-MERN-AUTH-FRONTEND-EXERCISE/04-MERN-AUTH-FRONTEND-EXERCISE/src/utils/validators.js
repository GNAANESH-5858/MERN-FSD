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
