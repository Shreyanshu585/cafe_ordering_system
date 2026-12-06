import api from './axiosInstance'
const data = (r) => r.data

export const getPublicMenu = () => api.get('/api/menu').then(data)
export const getAdminMenu = () => api.get('/api/menu/admin/overview').then(data)
export const addMenuItem = (productId) =>
  api.post('/api/menu', null, { params: { productId, displayOrder: 0 } }).then(data)
export const removeMenuItem = (menuItemId) => api.delete(`/api/menu/${menuItemId}`).then(data)
