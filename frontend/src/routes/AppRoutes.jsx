import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import AdminLayout from '../components/layout/AdminLayout'
import CustomerLayout from '../components/layout/CustomerLayout'
import AuthForm from '../pages/auth/AuthForm'
import CartPage from '../pages/customer/CartPage'
import CheckoutPage from '../pages/customer/CheckoutPage'
import HomePage from '../pages/customer/HomePage'
import MenuPage from '../pages/customer/MenuPage'
import OrderPage from '../pages/customer/OrderPage'
import OrdersPage from '../pages/customer/OrdersPage'
import ProductPage from '../pages/customer/ProductPage'
import ReviewsPage from '../pages/customer/ReviewsPage'
import NotFoundPage from '../pages/NotFoundPage'
import NotificationsPage from '../pages/NotificationsPage'
import AdminRoute from './AdminRoute'
import GuestRoute from './GuestRoute'
import ProtectedRoute from './ProtectedRoute'

// Admin screens (and Recharts) are downloaded only when an admin opens them.
const Dashboard = lazy(() => import('../pages/admin/DashboardPage'))
const Orders = lazy(() => import('../pages/admin/OrdersAdminPage'))
const Products = lazy(() => import('../pages/admin/ProductsAdminPage'))
const Categories = lazy(() => import('../pages/admin/CategoriesAdminPage'))
const Tables = lazy(() => import('../pages/admin/TablesAdminPage'))
const Payments = lazy(() => import('../pages/admin/PaymentsAdminPage'))
const Customers = lazy(() => import('../pages/admin/CustomersAdminPage'))
const Reviews = lazy(() => import('../pages/admin/ReviewsAdminPage'))
const Analytics = lazy(() => import('../pages/admin/AnalyticsPage'))

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<AuthForm key="login" mode="login" />} />
          <Route path="/register" element={<AuthForm key="register" mode="register" />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/products/:id" element={<ProductPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrderPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<Orders />} />
          <Route path="products" element={<Products />} />
          <Route path="categories" element={<Categories />} />
          <Route path="tables" element={<Tables />} />
          <Route path="payments" element={<Payments />} />
          <Route path="customers" element={<Customers />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="analytics" element={<Analytics />} />
        </Route>
      </Route>
    </Routes>
  )
}
