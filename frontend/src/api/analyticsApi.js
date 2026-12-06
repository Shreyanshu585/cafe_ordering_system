import api from './axiosInstance'
const data = (r) => r.data

export const getOverview = () => api.get('/api/analytics/overview').then(data)
export const getTopProducts = () => api.get('/api/analytics/top-selling-products').then(data)
