// The table id comes from the QR link. Accept positive whole numbers only.
export function readTableId(search) {
  const value = new URLSearchParams(search).get('table')
  return /^[1-9]\d*$/.test(value ?? '') ? value : null
}

// Where to send a signed-in user who is on the login or register page.
export function afterLogin(role, search, from) {
  if (role === 'ADMIN') return from?.startsWith('/admin') ? from : '/admin'
  const tableId = readTableId(search)
  if (tableId) return `/menu?table=${tableId}`
  return from && !from.startsWith('/admin') ? from : '/'
}
