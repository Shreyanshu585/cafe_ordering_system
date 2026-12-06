import api from './axiosInstance'
const data = (r) => r.data

export const createPayment = (body) => api.post('/api/payments/create', body).then(data)
export const getMyPayments = () => api.get('/api/payments/my-payments').then(data)
export const getAllPayments = () => api.get('/api/payments/admin/all').then(data)
export const confirmCash = (paymentId) => api.put(`/api/payments/admin/confirm-cash/${paymentId}`).then(data)
