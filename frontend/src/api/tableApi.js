import api from './axiosInstance'
const data = (r) => r.data

export const getTables = () => api.get('/api/tables').then(data)
export const createTable = (tableNumber) => api.post('/api/tables', { tableNumber }).then(data)
export const updateTable = (id, tableNumber) => api.put(`/api/tables/${id}`, { tableNumber }).then(data)
export const deleteTable = (id) => api.delete(`/api/tables/${id}`).then(data)
export const getQrImage = (id) => api.get(`/api/tables/${id}/qrcode`, { responseType: 'blob' }).then(data)
export const startSession = (tableId) => api.post(`/api/table-sessions/start/${tableId}`).then(data)
export const getActiveSession = (tableId) => api.get(`/api/table-sessions/active/${tableId}`).then(data)
export const getActiveSessions = () => api.get('/api/table-sessions/active').then(data) // ADMIN
export const closeSession = (sessionId) => api.put(`/api/table-sessions/close/${sessionId}`).then(data)
