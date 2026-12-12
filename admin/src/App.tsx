import { QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from 'react-router'
import { ErrorScreen } from '@shared/ErrorScreen'
import Layout from './components/Layout'
import { useStaff } from './lib/auth'
import { queryClient } from './lib/client'
import Audit from './pages/Audit'
import Banners from './pages/Banners'
import Bot from './pages/Bot'
import Brands from './pages/Brands'
import Categories from './pages/Categories'
import Collections from './pages/Collections'
import Dashboard from './pages/Dashboard'
import Excel from './pages/Excel'
import Login from './pages/Login'
import Order from './pages/Order'
import Orders from './pages/Orders'
import ProductEdit from './pages/ProductEdit'
import Products from './pages/Products'
import Reports from './pages/Reports'
import Reviews from './pages/Reviews'
import Staff from './pages/Staff'
import User from './pages/User'
import Users from './pages/Users'

/** Pages for the admin only; an operator who opens one is sent to the dashboard (the API would answer 403). */
function AdminOnly() {
  return useStaff()?.role === 'admin' ? <Outlet /> : <Navigate to="/" replace />
}

const router = createBrowserRouter([
  {
    errorElement: <ErrorScreen />,
    children: [
      { path: '/login', element: <Login /> },
      {
        element: <Layout />,
        children: [
          { path: '/', element: <Dashboard /> },
          { path: '/orders', element: <Orders /> },
          { path: '/orders/:id', element: <Order /> },
          { path: '/users', element: <Users /> },
          { path: '/users/:id', element: <User /> },
          { path: '/reviews', element: <Reviews /> },
          {
            element: <AdminOnly />,
            children: [
              { path: '/products', element: <Products /> },
              { path: '/products/new', element: <ProductEdit /> },
              { path: '/products/:id', element: <ProductEdit /> },
              { path: '/categories', element: <Categories /> },
              { path: '/brands', element: <Brands /> },
              { path: '/collections', element: <Collections /> },
              { path: '/banners', element: <Banners /> },
              { path: '/reports', element: <Reports /> },
              { path: '/excel', element: <Excel /> },
              { path: '/audit', element: <Audit /> },
              { path: '/staff', element: <Staff /> },
              { path: '/bot', element: <Bot /> },
            ],
          },
          { path: '*', element: <Navigate to="/" replace /> },
        ],
      },
    ],
  },
])

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
