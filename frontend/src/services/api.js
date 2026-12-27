import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://cardiocare-api-a4rh.onrender.com',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message
      || error.response?.data?.error
      || (error.code === 'ECONNABORTED'
        ? 'The request timed out. Please try again.'
        : error.response
          ? `Request failed (${error.response.status}).`
          : 'The server could not be reached. Please try again later.')
    const apiError = new Error(message)
    apiError.status = error.response?.status
    return Promise.reject(apiError)
  },
)
