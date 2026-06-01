import axios from 'axios'

/**
 * Standard API error shape returned by the Spring Boot global exception handler.
 * {
 *   timestamp: string,
 *   status: number,
 *   errorCode: string,
 *   message: string,
 *   path: string,
 *   details?: Record<string, string>
 * }
 */
export class ApiError extends Error {
  constructor({ status, errorCode, message, path, details }) {
    super(message || 'An unexpected error occurred')
    this.name = 'ApiError'
    this.status = status
    this.errorCode = errorCode
    this.path = path
    this.details = details || null
  }

  isUnauthorized() {
    return this.status === 401
  }

  isForbidden() {
    return this.status === 403
  }

  isNotFound() {
    return this.status === 404
  }

  isConflict() {
    return this.status === 409
  }

  isValidationError() {
    return this.status === 400 && this.errorCode === 'ERR_003'
  }

  getFieldErrors() {
    return this.details || {}
  }
}

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const { response } = error

    if (response?.data) {
      const data = response.data
      const apiError = new ApiError({
        status: data.status || response.status,
        errorCode: data.errorCode,
        message: data.message,
        path: data.path,
        details: data.details,
      })

      // Handle authentication / authorization globally
      if (apiError.isUnauthorized()) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        window.location.href = '/login'
        return Promise.reject(apiError)
      }

      if (apiError.isForbidden()) {
        // Let components decide how to display forbidden errors
        return Promise.reject(apiError)
      }

      return Promise.reject(apiError)
    }

    // Network or unknown errors
    const networkError = new ApiError({
      status: 0,
      errorCode: 'NETWORK_ERROR',
      message: error.message || 'Network error. Please check your connection.',
      path: error.config?.url,
      details: null,
    })

    return Promise.reject(networkError)
  }
)

export default apiClient
