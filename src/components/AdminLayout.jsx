import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { clearAdminKey } from '../api/client.js'
import {
  LayoutDashboard,
  Package,
  School,
  ShoppingCart,
  Users,
  LogOut,
} from 'lucide-react'

const navCls = ({ isActive }) =>
  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-slate-800 text-white'
      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
  }`

export default function AdminLayout() {
  const navigate = useNavigate()

  const logout = () => {
    clearAdminKey()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="flex h-full w-52 shrink-0 flex-col overflow-hidden bg-slate-900 text-white">
        <div className="shrink-0 border-b border-slate-700 px-4 py-4">
          <Link to="/dashboard" className="text-lg font-semibold tracking-tight">
            Union Admin
          </Link>
        </div>
        <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-hidden p-3">
          <NavLink to="/dashboard" className={navCls}>
            <LayoutDashboard className="h-4 w-4 shrink-0 opacity-80" />
            Dashboard
          </NavLink>
          <NavLink to="/orders" className={navCls}>
            <ShoppingCart className="h-4 w-4 shrink-0 opacity-80" />
            Orders
          </NavLink>
          <NavLink to="/users" className={navCls}>
            <Users className="h-4 w-4 shrink-0 opacity-80" />
            Users
          </NavLink>
          <NavLink to="/universities" className={navCls}>
            <School className="h-4 w-4 shrink-0 opacity-80" />
            Universities
          </NavLink>
          <NavLink to="/products" className={navCls}>
            <Package className="h-4 w-4 shrink-0 opacity-80" />
            Products
          </NavLink>
        </nav>
        <div className="shrink-0 border-t border-slate-700 p-3">
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </aside>
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-slate-100">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
