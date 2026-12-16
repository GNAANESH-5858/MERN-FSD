import axiosClient from './axiosClient'

export const registerUser = async ({ name, email, password, age }) => {
  const response = await axiosClient.post(
    '/auth/register',
    { name, email, password, age },
    { skipAuthRedirect: true }
  )
  return response.data
}

export const loginUser = async ({ email, password }) => {
  const response = await axiosClient.post(
    '/auth/login',
    { email, password },
    { skipAuthRedirect: true }
  )
  return response.data
}

export const getMe = async ({ initial = false } = {}) => {
  const response = await axiosClient.get('/auth/me', { skipAuthRedirect: initial })
  return response.data
}

export const logoutUser = async () => {
  const response = await axiosClient.post('/auth/logout', undefined, { skipAuthRedirect: true })
  return response.data
}
