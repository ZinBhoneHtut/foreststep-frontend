import { defineStore } from 'pinia'
import { authApi } from '../api/index.js'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    loading: false,
    error: null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    isAdmin: (state) => state.user?.roles?.includes('ROLE_ADMIN') || false,
    username: (state) => state.user?.username || '',
    fullName: (state) => state.user?.fullName || '',
  },

  actions: {
    async login(credentials) {
      this.loading = true
      this.error = null
      try {
        const response = await authApi.login(credentials)
        const { token, tokenType, ...userData } = response.data.data
        this.token = token
        this.user = userData
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(userData))
        return { success: true }
      } catch (err) {
        this.error = err.message || 'Login failed'
        return { success: false, error: err }
      } finally {
        this.loading = false
      }
    },

    async register(data) {
      this.loading = true
      this.error = null
      try {
        const response = await authApi.register(data)
        const { token, tokenType, ...userData } = response.data.data
        this.token = token
        this.user = userData
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(userData))
        return { success: true }
      } catch (err) {
        this.error = err.message || 'Registration failed'
        return { success: false, error: err }
      } finally {
        this.loading = false
      }
    },

    logout() {
      this.token = null
      this.user = null
      this.error = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },
  },
})
