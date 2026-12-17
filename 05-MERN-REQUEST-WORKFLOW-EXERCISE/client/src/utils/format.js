export const formatAmount = (value) =>
  typeof value === 'number' ? value.toLocaleString('en-IN') : value

export const formatDate = (value) => (value ? new Date(value).toLocaleString() : '-')

export const formatDay = (value) => (value ? new Date(value).toLocaleDateString() : '-')
