import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  ArrowDownLeft,
  ArrowUpRight,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Tag,
  Truck,
  Users,
} from 'lucide-react'
import { useAuth } from '../AuthContext'

const MENU = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: null },
  { to: '/items', label: 'Data Barang', icon: Package, roles: null },
  { to: '/categories', label: 'Kategori', icon: Tag, roles: ['admin_gudang', 'administrator'] },
  { to: '/suppliers', label: 'Pemasok', icon: Truck, roles: ['admin_gudang', 'staf_pembelian', 'administrator'] },
  { to: '/in', label: 'Barang Masuk', icon: ArrowDownLeft, roles: ['admin_gudang', 'staf_pembelian', 'administrator'] },
  { to: '/out', label: 'Barang Keluar', icon: ArrowUpRight, roles: ['admin_gudang', 'administrator'] },
  { to: '/opname', label: 'Stock Opname', icon: ClipboardCheck, roles: ['admin_gudang', 'administrator'] },
  { to: '/reports', label: 'Laporan', icon: FileText, roles: ['admin_gudang', 'manajer', 'administrator'] },
  { to: '/users', label: 'Pengguna', icon: Users, roles: ['administrator'] },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(true)

  const menus = MENU.filter((menu) => !menu.roles || menu.roles.includes(user.role))

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className={`${open ? 'w-64' : 'w-16'} flex shrink-0 flex-col bg-gray-900 text-white transition-all`}>
        <div className="flex items-center justify-between border-b border-gray-800 p-4">
          {open ? <Link to="/" className="text-sm font-bold tracking-wide">INVENTORY</Link> : <span className="text-xs font-bold">INV</span>}
          <button onClick={() => setOpen(!open)} className="rounded p-1 hover:bg-gray-800" aria-label="Buka/tutup menu">
            <Menu className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 space-y-1 p-2">
          {menus.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-800'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              {open && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-gray-800 p-3">
          {open && (
            <div className="mb-2 text-xs">
              <p className="font-semibold">{user.name}</p>
              <p className="capitalize text-gray-400">{user.role.replace('_', ' ')}</p>
            </div>
          )}
          <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300">
            <LogOut className="h-4 w-4" /> {open && 'Keluar'}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6">
          <h2 className="text-lg font-semibold text-gray-800">Sistem Informasi Inventory</h2>
          <span className="text-sm text-gray-500">
            {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
