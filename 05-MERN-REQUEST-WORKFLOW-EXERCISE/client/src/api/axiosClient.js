import axios from 'axios'

const axiosClient = axios.create({
  baseURL: '/api',
})

let unauthorizedHandler = null

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler
}

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const skip = error.config?.skipAuthRedirect
    if (status === 401 && !skip && unauthorizedHandler) {
      unauthorizedHandler()
    }
    return Promise.reject(error)
  }
)

export const NETWORK_ERROR_MESSAGE = 'Cannot reach the server. Please try again.'

export const getErrorMessage = (error) => {
  if (!error.response) {
    return NETWORK_ERROR_MESSAGE
  }
  return error.response.data?.message || 'Something went wrong. Please try again.'
}

export const getErrorList = (error) => {
  const errors = error.response?.data?.errors
  return Array.isArray(errors) ? errors : []
}

export default axiosClient
