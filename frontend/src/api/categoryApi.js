import api from './axiosInstance'
const data = (r) => r.data

export const getActiveCategories = () => api.get('/api/categories/active').then(data)
export const getAllCategories = () => api.get('/api/categories').then(data) // ADMIN
export const createCategory = (body) => api.post('/api/categories', body).then(data)
export const updateCategory = (id, body) => api.put(`/api/categories/${id}`, body).then(data)
export const setCategoryActive = (id, active) =>
  api.put(`/api/categories/${id}/${active ? 'activate' : 'deactivate'}`).then(data)
export const getCategoryById = (id) => api.get(`/api/categories/${id}`).then(data)
