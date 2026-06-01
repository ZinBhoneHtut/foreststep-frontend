import { defineStore } from 'pinia'
import { speciesApi } from '../api/index.js'

export const useSpeciesStore = defineStore('species', {
  state: () => ({
    species: [],
    currentSpecies: null,
    loading: false,
    error: null,
  }),

  actions: {
    async fetchSpecies() {
      this.loading = true
      this.error = null
      try {
        const response = await speciesApi.getAll()
        this.species = response.data.data || []
      } catch (err) {
        this.error = err.message || 'Failed to load species'
      } finally {
        this.loading = false
      }
    },

    async fetchSpeciesById(id) {
      this.loading = true
      this.error = null
      try {
        const response = await speciesApi.getById(id)
        this.currentSpecies = response.data.data
      } catch (err) {
        this.error = err.message || 'Failed to load species'
      } finally {
        this.loading = false
      }
    },

    async createSpecies(data) {
      this.loading = true
      this.error = null
      try {
        await speciesApi.create(data)
        await this.fetchSpecies()
        return { success: true }
      } catch (err) {
        this.error = err.message || 'Failed to create species'
        return { success: false, error: err }
      } finally {
        this.loading = false
      }
    },

    async updateSpecies(id, data) {
      this.loading = true
      this.error = null
      try {
        await speciesApi.update(id, data)
        await this.fetchSpecies()
        return { success: true }
      } catch (err) {
        this.error = err.message || 'Failed to update species'
        return { success: false, error: err }
      } finally {
        this.loading = false
      }
    },

    async deleteSpecies(id) {
      this.loading = true
      this.error = null
      try {
        await speciesApi.delete(id)
        await this.fetchSpecies()
        return { success: true }
      } catch (err) {
        this.error = err.message || 'Failed to delete species'
        return { success: false, error: err }
      } finally {
        this.loading = false
      }
    },
  },
})
