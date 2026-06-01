import { defineStore } from 'pinia'
import { treeApi } from '../api/index.js'

export const useTreeStore = defineStore('trees', {
  state: () => ({
    trees: [],
    currentTree: null,
    loading: false,
    error: null,
  }),

  actions: {
    async fetchTrees() {
      this.loading = true
      this.error = null
      try {
        const response = await treeApi.getAll()
        this.trees = response.data.data || []
      } catch (err) {
        this.error = err.message || 'Failed to load trees'
      } finally {
        this.loading = false
      }
    },

    async fetchTree(id) {
      this.loading = true
      this.error = null
      try {
        const response = await treeApi.getById(id)
        this.currentTree = response.data.data
      } catch (err) {
        this.error = err.message || 'Failed to load tree'
      } finally {
        this.loading = false
      }
    },

    async createTree(data) {
      this.loading = true
      this.error = null
      try {
        const response = await treeApi.create(data)
        const created = response.data.data
        await this.fetchTrees()
        return { success: true, tree: created }
      } catch (err) {
        this.error = err.message || 'Failed to create tree'
        return { success: false, error: err }
      } finally {
        this.loading = false
      }
    },

    async updateTree(id, data) {
      this.loading = true
      this.error = null
      try {
        await treeApi.update(id, data)
        await this.fetchTrees()
        return { success: true }
      } catch (err) {
        this.error = err.message || 'Failed to update tree'
        return { success: false, error: err }
      } finally {
        this.loading = false
      }
    },

    async deleteTree(id) {
      this.loading = true
      this.error = null
      try {
        await treeApi.delete(id)
        await this.fetchTrees()
        return { success: true }
      } catch (err) {
        this.error = err.message || 'Failed to delete tree'
        return { success: false, error: err }
      } finally {
        this.loading = false
      }
    },

    async uploadTreeImages(id, files) {
      this.loading = true
      this.error = null
      try {
        const formData = new FormData()
        files.forEach((file) => formData.append('files', file))
        const response = await treeApi.uploadImages(id, formData)
        if (this.currentTree && this.currentTree.id === Number(id)) {
          this.currentTree.images = response.data.data || []
        }
        return { success: true, images: response.data.data || [] }
      } catch (err) {
        this.error = err.message || 'Failed to upload images'
        return { success: false, error: err }
      } finally {
        this.loading = false
      }
    },

    async deleteTreeImage(treeId, imageId) {
      this.loading = true
      this.error = null
      try {
        await treeApi.deleteImage(treeId, imageId)
        if (this.currentTree && this.currentTree.id === Number(treeId)) {
          this.currentTree.images = (this.currentTree.images || []).filter(
            (img) => img.id !== imageId
          )
        }
        return { success: true }
      } catch (err) {
        this.error = err.message || 'Failed to delete image'
        return { success: false, error: err }
      } finally {
        this.loading = false
      }
    },
  },
})
