import axios from 'axios'
import { clearAuth, isExpired, readAuth } from '../utils/token'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 15000,
})

const PUBLIC_PATHS = ['/api/auth/login', '/api/auth/register']

function endSession() {
  clearAuth()
  window.dispatchEvent(new Event('auth:expired'))
}

api.interceptors.request.use((config) => {
  if (PUBLIC_PATHS.includes(config.url)) return config
  const token = readAuth()?.token
  if (token && isExpired(token)) endSession()
  else if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only 401 ends the session. This backend can also answer 403 for
    // ordinary failures, so 403 must not log the user out.
    if (error.response?.status === 401 && !PUBLIC_PATHS.includes(error.config?.url)) endSession()
    return Promise.reject(error)
  },
)

export default api
