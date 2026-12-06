export const ORDER_STEPS = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED']
export const STEP_LABELS = { PENDING: 'Order placed', CONFIRMED: 'Confirmed', PREPARING: 'Preparing', READY: 'Ready', COMPLETED: 'Completed', CANCELLED: 'Cancelled' }

export const isFinished = (status) => status === 'COMPLETED' || status === 'CANCELLED'
export const canCancel = (status) => status === 'PENDING' || status === 'CONFIRMED'
export const newestFirst = (list) => [...list].sort((a, b) => b.id - a.id) // ids are reliable; old dates can be null
export const paymentFor = (payments, orderId) => payments?.find((p) => p.orderId === orderId)
