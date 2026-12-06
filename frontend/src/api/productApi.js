import api from './axiosInstance'
const data = (r) => r.data

export const getAvailableProducts = () => api.get('/api/products/available').then(data)
export const getAllProducts = () => api.get('/api/products').then(data) // ADMIN
export const getProduct = (id) => api.get(`/api/products/${id}`).then(data)
export const createProduct = (body) => api.post('/api/products', body).then(data)
export const updateProduct = (id, body) => api.put(`/api/products/${id}`, body).then(data)
export const deleteProduct = (id) => api.delete(`/api/products/${id}`).then(data)
export const setAvailability = (id, available) =>
  api.put(`/api/products/${id}/availability`, null, { params: { available } }).then(data)
