import { QueryClientProvider } from '@tanstack/react-query'
import { RefreshCw, ShieldAlert, Smartphone } from 'lucide-react'
import { useEffect } from 'react'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import Layout from './components/Layout'
import { ErrorScreen } from '@shared/ErrorScreen'
import { LogoBadge } from '@shared/Logo'
import { Button, Spinner } from './components/ui'
import { t } from './i18n'
import { gate, queryClient, type Gate } from './lib/client'
import { boot } from './lib/session'
import Cart from './pages/Cart'
import Catalog from './pages/Catalog'
import Checkout from './pages/Checkout'
import Favorites from './pages/Favorites'
import Home from './pages/Home'
import Order from './pages/Order'
import Orders from './pages/Orders'
import Product from './pages/Product'
import Products from './pages/Products'
import Profile from './pages/Profile'
import Reviews from './pages/Reviews'

const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <ErrorScreen />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/catalog', element: <Catalog /> },
      { path: '/products', element: <Products /> },
      { path: '/search', element: <Products search /> },
      { path: '/product/:id', element: <Product /> },
      { path: '/product/:id/reviews', element: <Reviews /> },
      { path: '/cart', element: <Cart /> },
      { path: '/checkout', element: <Checkout /> },
      { path: '/orders', element: <Orders /> },
      { path: '/orders/:id', element: <Order /> },
      { path: '/favorites', element: <Favorites /> },
      { path: '/profile', element: <Profile /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

export default function App() {
  const state = gate.use()
  useEffect(() => { void boot() }, [])

  if (state !== 'ready') return <GateScreen state={state} />
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}

/** Signing in, or a reason the shop cannot open. */
function GateScreen({ state }: { state: Exclude<Gate, 'ready'> }) {
  if (state === 'loading') {
    return (
      <div className="grid min-h-dvh place-items-center">
        <div className="flex flex-col items-center gap-6">
          <LogoBadge size={176} />
          <Spinner />
        </div>
      </div>
    )
  }
  const screens = {
    blocked: { icon: ShieldAlert, title: t('blockedTitle'), text: t('blockedText') },
    reopen: { icon: Smartphone, title: t('reopenTitle'), text: t('reopenText') },
    error: { icon: RefreshCw, title: t('errorTitle'), text: '' },
  }
  const { icon: Icon, title, text } = screens[state]
  return (
    <div className="grid min-h-dvh place-items-center px-8 text-center">
      <div className="flex flex-col items-center gap-3">
        <span className="grid size-16 place-items-center rounded-full bg-brand-soft text-brand">
          <Icon className="size-8" />
        </span>
        <h1 className="text-xl font-semibold">{title}</h1>
        {text && <p className="text-muted">{text}</p>}
        {state === 'error' && <Button size="lg" className="mt-2 w-full" onClick={() => void boot()}>{t('retry')}</Button>}
      </div>
    </div>
  )
}
