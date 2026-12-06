// Customers see these messages, never raw server errors.
export function friendlyError(error) {
  if (!error.response) return 'Cannot reach the cafe server. Check your connection.'
  const { status, data } = error.response
  // 400, 404 and 409 messages are written for users by the backend's exception handlers.
  if ([400, 404, 409].includes(status) && typeof data?.message === 'string') return data.message
  const messages = {
    400: 'Please check the details and try again.',
    401: 'Please sign in again.',
    403: 'This action could not be completed.',
    404: 'We could not find that.',
    409: 'This conflicts with something that already exists.',
  }
  return messages[status] ?? 'Something went wrong. Please try again.'
}
