import api from './axiosInstance'
const data = (r) => r.data

export const getNotifications = () => api.get('/api/notifications').then(data)
export const markRead = (id) => api.put(`/api/notifications/${id}/read`).then(data)
export const markAllRead = () => api.put('/api/notifications/read-all').then(data)
export const deleteNotification = (id) => api.delete(`/api/notifications/${id}`).then(data)
