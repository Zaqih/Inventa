import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './AuthContext'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Items from './pages/Items'
import Categories from './pages/Categories'
import Suppliers from './pages/Suppliers'
import Transactions from './pages/Transactions'
import Reports from './pages/Reports'
import Users from './pages/Users'
import Login from './pages/Login'

function Protected({ children, roles }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />
  }
  return children
}

export default function App() {
  const basename = (typeof window !== 'undefined' && window.__BASE_PATH__) || '/'
  return (
    <AuthProvider>
      <BrowserRouter basename={basename}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            element={
              <Protected>
                <Layout />
              </Protected>
            }
          >
            <Route path="/" element={<Dashboard />} />
            <Route path="/items" element={<Items />} />
            <Route
              path="/categories"
              element={
                <Protected roles={['admin_gudang', 'administrator']}>
                  <Categories />
                </Protected>
              }
            />
            <Route
              path="/suppliers"
              element={
                <Protected roles={['admin_gudang', 'staf_pembelian', 'administrator']}>
                  <Suppliers />
                </Protected>
              }
            />
            <Route
              path="/in"
              element={
                <Protected roles={['admin_gudang', 'staf_pembelian', 'administrator']}>
                  <Transactions type="in" />
                </Protected>
              }
            />
            <Route
              path="/out"
              element={
                <Protected roles={['admin_gudang', 'administrator']}>
                  <Transactions type="out" />
                </Protected>
              }
            />
            <Route
              path="/opname"
              element={
                <Protected roles={['admin_gudang', 'administrator']}>
                  <Transactions type="opname" />
                </Protected>
              }
            />
            <Route
              path="/reports"
              element={
                <Protected roles={['admin_gudang', 'manajer', 'administrator']}>
                  <Reports />
                </Protected>
              }
            />
            <Route
              path="/users"
              element={
                <Protected roles={['administrator']}>
                  <Users />
                </Protected>
              }
            />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
