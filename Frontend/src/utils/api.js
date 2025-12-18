import axios from 'axios'

const normalizeBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL
  if (envUrl && typeof envUrl === 'string') {
    return envUrl.replace(/\/+$/, '')
  }
  // Default to local dev server
  return 'http://localhost:5000/api'
}

const api = axios.create({
  baseURL: normalizeBaseUrl(),
  withCredentials: false,
})

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Surface clearer error messages to callers
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Request failed, please try again'
    return Promise.reject(new Error(message))
  }
)

export default api


