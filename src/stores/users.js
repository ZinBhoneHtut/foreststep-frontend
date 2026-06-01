import { defineStore } from 'pinia'
import { userApi, roleApi } from '../api/index.js'

export const useUserStore = defineStore('users', {
  state: () => ({
    users: [],
    roles: [],
    currentUser: null,
    loading: false,
    error: null,
  }),

  actions: {
    async fetchUsers() {
      this.loading = true
      this.error = null
      try {
        const response = await userApi.getAll()
        this.users = response.data.data || []
      } catch (err) {
        this.error = err.message || 'Failed to load users'
      } finally {
        this.loading = false
      }
    },

    async fetchRoles() {
      this.loading = true
      this.error = null
      try {
        const response = await roleApi.getAll()
        this.roles = response.data.data || []
      } catch (err) {
        this.error = err.message || 'Failed to load roles'
      } finally {
        this.loading = false
      }
    },

    async fetchUser(id) {
      this.loading = true
      this.error = null
      try {
        const response = await userApi.getById(id)
        this.currentUser = response.data.data
      } catch (err) {
        this.error = err.message || 'Failed to load user'
      } finally {
        this.loading = false
      }
    },

    async createUser(data) {
      this.loading = true
      this.error = null
      try {
        await userApi.create(data)
        await this.fetchUsers()
        return { success: true }
      } catch (err) {
        this.error = err.message || 'Failed to create user'
        return { success: false, error: err }
      } finally {
        this.loading = false
      }
    },

    async updateUser(id, data) {
      this.loading = true
      this.error = null
      try {
        await userApi.update(id, data)
        await this.fetchUsers()
        return { success: true }
      } catch (err) {
        this.error = err.message || 'Failed to update user'
        return { success: false, error: err }
      } finally {
        this.loading = false
      }
    },

    async deleteUser(id) {
      this.loading = true
      this.error = null
      try {
        await userApi.delete(id)
        await this.fetchUsers()
        return { success: true }
      } catch (err) {
        this.error = err.message || 'Failed to delete user'
        return { success: false, error: err }
      } finally {
        this.loading = false
      }
    },

    async createRole(data) {
      this.loading = true
      this.error = null
      try {
        await roleApi.create(data)
        await this.fetchRoles()
        return { success: true }
      } catch (err) {
        this.error = err.message || 'Failed to create role'
        return { success: false, error: err }
      } finally {
        this.loading = false
      }
    },

    async updateRole(id, data) {
      this.loading = true
      this.error = null
      try {
        await roleApi.update(id, data)
        await this.fetchRoles()
        return { success: true }
      } catch (err) {
        this.error = err.message || 'Failed to update role'
        return { success: false, error: err }
      } finally {
        this.loading = false
      }
    },

    async deleteRole(id) {
      this.loading = true
      this.error = null
      try {
        await roleApi.delete(id)
        await this.fetchRoles()
        return { success: true }
      } catch (err) {
        this.error = err.message || 'Failed to delete role'
        return { success: false, error: err }
      } finally {
        this.loading = false
      }
    },
  },
})
