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
  X,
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
  const [mobileOpen, setMobileOpen] = useState(false)

  const menus = MENU.filter((menu) => !menu.roles || menu.roles.includes(user.role))

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const SidebarContent = ({ isMobile = false }) => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-teal-700/30 p-5">
        {(open || isMobile) ? (
          <Link to="/" onClick={() => setMobileOpen(false)} className="text-sm font-black tracking-wider text-yellow-400 uppercase">
            INVENTA
          </Link>
        ) : (
          <span className="text-xs font-black">INV</span>
        )}
        {isMobile ? (
          <button onClick={() => setMobileOpen(false)} className="rounded-full p-2 text-teal-200 hover:bg-teal-700 hover:text-white" aria-label="Tutup Menu">
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button onClick={() => setOpen(!open)} className="rounded-full p-2 hover:bg-teal-700" aria-label="Menu">
            <Menu className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1.5 p-3 overflow-y-auto">
        {menus.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-all ${
                isActive ? 'bg-teal-700 text-white shadow-lg' : 'text-teal-200 hover:bg-white/10'
              }`
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            {(open || isMobile) && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-teal-700/30 p-5">
        {(open || isMobile) && (
          <div className="mb-4 text-xs">
            <p className="font-bold text-yellow-300 uppercase tracking-wider">AKTIF</p>
            <p className="text-sm font-bold truncate">{user.name}</p>
            <p className="text-teal-200 text-[10px] capitalize">{user.role.replace('_', ' ')}</p>
          </div>
        )}
        <button onClick={handleLogout} className="flex items-center gap-2 text-xs font-medium text-yellow-400 hover:text-white">
          <LogOut className="h-4 w-4" /> {(open || isMobile) && 'Keluar'}
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Backdrop Mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-teal-600 text-white shadow-2xl transition-transform duration-300 ease-in-out md:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent isMobile />
      </aside>

      {/* Sidebar Desktop */}
      <aside
        className={`hidden md:flex shrink-0 flex-col bg-teal-600 text-white transition-all duration-300 ${
          open ? 'w-64' : 'w-20'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Konten Utama */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between bg-white px-4 md:px-8 shadow-sm border-b border-gray-100">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 md:hidden"
              aria-label="Buka Menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="text-lg md:text-xl font-black text-gray-900 tracking-tight truncate">
              Inventa
            </h2>
          </div>
          <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full uppercase tracking-widest hidden sm:inline-block">
            {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )
}