import api from './axiosInstance'
const data = (r) => r.data

export const getCart = () => api.get('/api/cart').then(data)
export const addItem = (productId, quantity) =>
  api.post('/api/cart/add', null, { params: { productId, quantity } }).then(data)
export const updateItem = (productId, quantity) =>
  api.put(`/api/cart/update/${productId}`, null, { params: { quantity } }).then(data)
export const removeItem = (productId) => api.delete(`/api/cart/remove/${productId}`).then(data)
export const clearCart = () => api.delete('/api/cart/clear').then(data)
