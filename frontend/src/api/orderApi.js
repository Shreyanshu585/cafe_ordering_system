import api from './axiosInstance'
const data = (r) => r.data

export const placeOrder = (tableId) => api.post('/api/orders/place', null, { params: { tableId } }).then(data)
export const getMyOrders = () => api.get('/api/orders/my-orders').then(data)
export const getOrder = (id) => api.get(`/api/orders/${id}`).then(data)
export const cancelOrder = (id) => api.put(`/api/orders/${id}/cancel`).then(data)
export const confirmPickup = (id) => api.put(`/api/orders/${id}/confirm-pickup`).then(data) // order owner
export const getAllOrders = () => api.get('/api/orders/admin/all').then(data)
export const getAllOrdersWithPayments = () => api.get('/api/orders/admin/all-with-payments').then(data)
export const acceptOrder = (id) => api.put(`/api/orders/${id}/accept`).then(data)
export const rejectOrder = (id) => api.put(`/api/orders/${id}/reject`).then(data)
export const startPreparing = (id, preparationMinutes) =>
  api.put(`/api/orders/${id}/start-preparing`, null, { params: { preparationMinutes } }).then(data)
