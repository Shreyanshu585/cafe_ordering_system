import api from './axiosInstance'
const data = (r) => r.data

export const createReview = (body) => api.post('/api/reviews', body).then(data)
export const getAllReviews = () => api.get('/api/reviews').then(data) // ADMIN
export const getMyReviews = () => api.get('/api/reviews/my-reviews').then(data)
export const updateReview = (id, body) => api.put(`/api/reviews/${id}`, body).then(data)
export const deleteReview = (id) => api.delete(`/api/reviews/${id}`).then(data)
export const getAverageRating = () => api.get('/api/reviews/average-rating').then(data)
