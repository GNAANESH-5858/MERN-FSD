import axiosClient from './axiosClient'

export const createRequest = async (values) => {
  const response = await axiosClient.post('/requests', values)
  return response.data
}

export const getMyRequests = async () => {
  const response = await axiosClient.get('/requests/my')
  return response.data
}

export const getAllRequests = async () => {
  const response = await axiosClient.get('/requests')
  return response.data
}

export const getRequest = async (id) => {
  const response = await axiosClient.get(`/requests/${encodeURIComponent(id)}`)
  return response.data
}

export const updateRequest = async (id, values) => {
  const response = await axiosClient.patch(`/requests/${encodeURIComponent(id)}`, values)
  return response.data
}

export const submitRequest = async (id) => {
  const response = await axiosClient.patch(`/requests/${encodeURIComponent(id)}/submit`)
  return response.data
}

export const discardRequest = async (id) => {
  const response = await axiosClient.delete(`/requests/${encodeURIComponent(id)}`)
  return response.data
}

export const cancelRequest = async (id) => {
  const response = await axiosClient.patch(`/requests/${encodeURIComponent(id)}/cancel`)
  return response.data
}

export const decideRequest = async (id, { status, remarks }) => {
  const body = { status }
  if (remarks && remarks.trim()) {
    body.remarks = remarks.trim()
  }
  const response = await axiosClient.patch(`/requests/${encodeURIComponent(id)}/status`, body)
  return response.data
}
