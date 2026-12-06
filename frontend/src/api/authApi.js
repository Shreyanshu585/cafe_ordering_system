import api from './axiosInstance'

// Matches auth-service: AuthController, LoginRequest, UserDTO, AuthResponse.
export const register = ({ name, email, password }) =>
  api.post('/api/auth/register', { name, email, password }).then((r) => r.data)

export const login = ({ email, password }) =>
  api.post('/api/auth/login', { email, password }).then((r) => r.data)

export const validate = () => api.get('/api/auth/validate').then((r) => r.data)
