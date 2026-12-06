import axios from 'axios'
import {
  isBackendUnavailable,
  isHtmlFallbackResponse,
  resolveMockResponse,
} from './mockFallback'

const api = axios.create({
  baseURL: '/api',
  timeout: 8000,
  headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
})

// Attach token from localStorage to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Fall back to local fakeData.json when backend API is unavailable or not found
api.interceptors.response.use(
  (res) => {
    if (isHtmlFallbackResponse(res)) {
      const mockRes = resolveMockResponse(res.config)
      if (mockRes) {
        console.warn(`[API Fallback] Backend API not found for ${res.config.url}. Using fakeData.json.`)
        return mockRes
      }
    }
    return res
  },
  (err) => {
    if (isBackendUnavailable(err) && err.config) {
      try {
        const mockRes = resolveMockResponse(err.config)
        if (mockRes) {
          console.warn(`[API Fallback] Backend unreachable for ${err.config.url}. Using fakeData.json.`)
          return mockRes
        }
      } catch (mockErr) {
        return Promise.reject(mockErr)
      }
    }

    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('mock_user')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

export default api
