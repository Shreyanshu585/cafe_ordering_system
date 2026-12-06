import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import * as cartApi from '../api/cartApi'
import useAction from '../hooks/useAction'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)
const EMPTY = { items: [], totalAmount: 0 }

export function CartProvider({ children }) {
  const { user, isAdmin } = useAuth()
  const email = user && !isAdmin ? user.email : null
  const [cart, setCart] = useState(EMPTY)
  const [loadedFor, setLoadedFor] = useState(null)
  // True from the first render, so pages never mistake an unloaded cart for an empty one.
  const loading = Boolean(email) && loadedFor !== email
  const [error, setError] = useState(false)
  const { busy, run } = useAction()

  const refresh = useCallback(async () => {
    if (!email) return setCart(EMPTY)
    try {
      setCart(await cartApi.getCart())
      setError(false)
    } catch (e) {
      // cart-service errors for a user who has no cart yet. Only an unreachable
      // server (no response, or a gateway error) is shown as a failure.
      const status = e.response?.status
      setError(!status || status >= 502)
      setCart(EMPTY)
    }
  }, [email])

  useEffect(() => {
    setCart(EMPTY)
    setLoadedFor(null)
    refresh().finally(() => setLoadedFor(email))
  }, [email, refresh])

  const change = (key, call, message) => run(key, async () => {
    await call()
    await refresh()
  }, message)

  const value = {
    cart, loading, error, busy, refresh,
    count: cart.items.reduce((sum, i) => sum + i.quantity, 0),
    quantityOf: (productId) => cart.items.find((i) => i.productId === productId)?.quantity ?? 0,
    add: (productId, quantity = 1) => change(productId, () => cartApi.addItem(productId, quantity), 'Added to cart'),
    setQuantity: (productId, quantity) =>
      change(productId, () => (quantity < 1 ? cartApi.removeItem(productId) : cartApi.updateItem(productId, quantity))),
    remove: (productId) => change(productId, () => cartApi.removeItem(productId), 'Removed'),
    clear: () => change('clear', cartApi.clearCart, 'Cart cleared'),
  }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
