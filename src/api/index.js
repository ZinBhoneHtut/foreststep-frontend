import apiClient from './axios.js'

export const authApi = {
  login: (credentials) => apiClient.post('/api/auth/login', credentials),
  register: (data) => apiClient.post('/api/auth/register', data),
}

export const treeApi = {
  getAll: () => apiClient.get('/api/admin/trees'),
  getById: (id) => apiClient.get(`/api/admin/trees/${id}`),
  getByRegistration: (regNo) => apiClient.get(`/api/admin/trees/registration/${regNo}`),
  getByOwner: (ownerId) => apiClient.get(`/api/admin/trees/owner/${ownerId}`),
  getBySpecies: (speciesId) => apiClient.get(`/api/admin/trees/species/${speciesId}`),
  create: (data) => apiClient.post('/api/admin/trees', data),
  update: (id, data) => apiClient.put(`/api/admin/trees/${id}`, data),
  delete: (id) => apiClient.delete(`/api/admin/trees/${id}`),
  uploadImages: (id, formData) => apiClient.post(`/api/admin/trees/${id}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteImage: (treeId, imageId) => apiClient.delete(`/api/admin/trees/${treeId}/images/${imageId}`),
}

export const speciesApi = {
  getAll: () => apiClient.get('/api/admin/species'),
  getById: (id) => apiClient.get(`/api/admin/species/${id}`),
  create: (data) => apiClient.post('/api/admin/species', data),
  update: (id, data) => apiClient.put(`/api/admin/species/${id}`, data),
  delete: (id) => apiClient.delete(`/api/admin/species/${id}`),
}

export const userApi = {
  getAll: () => apiClient.get('/api/admin/users'),
  getById: (id) => apiClient.get(`/api/admin/users/${id}`),
  create: (data) => apiClient.post('/api/admin/users', data),
  update: (id, data) => apiClient.put(`/api/admin/users/${id}`, data),
  delete: (id) => apiClient.delete(`/api/admin/users/${id}`),
}

export const roleApi = {
  getAll: () => apiClient.get('/api/admin/roles'),
  getById: (id) => apiClient.get(`/api/admin/roles/${id}`),
  create: (data) => apiClient.post('/api/admin/roles', data),
  update: (id, data) => apiClient.put(`/api/admin/roles/${id}`, data),
  delete: (id) => apiClient.delete(`/api/admin/roles/${id}`),
}
