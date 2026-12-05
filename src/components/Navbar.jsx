import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LogOut, Menu, Shield, X } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

const ADMIN_EMAIL = 'admin@parapatgo.id'

const navItems = [
  { label: 'Beranda', to: '/' },
  { label: 'Hotel', to: '/hotel' },
  { label: 'Destinasi Wisata', to: '/destinasi' },
  { label: 'Kuliner', to: '/kuliner' },
  { label: 'Sewa Kapal', to: '/sewa-kapal' },
  { label: 'Paket Wisata', to: '/paket' },
  { label: 'Custom Itinerary', to: '/itinerary' },
]

export default function Navbar() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data?.user ?? null)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  async function handleLogout() {
    await supabase.auth.signOut()
    setMobileOpen(false)
    navigate('/login')
  }

  const isAdmin = (user?.email || '').toLowerCase() === ADMIN_EMAIL
  const displayName =
    user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Pengguna'

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-10 h-10 rounded-full border-2 border-ulosRed bg-creamToba text-deepMaroon font-heading font-extrabold text-sm flex items-center justify-center shadow-sm">
            PG
          </div>
          <span className="font-heading font-extrabold text-lg tracking-tight text-ulosRed">
            PARAPATGO!
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-gray-600">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                isActive
                  ? 'text-ulosRed font-semibold transition'
                  : 'hover:text-ulosRed transition'
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden sm:flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              <span className="text-xs font-semibold text-charcoalToba bg-warmGray px-3 py-1.5 rounded-lg border border-gray-200">
                {isAdmin ? 'Admin · ' : 'Halo, '}
                {displayName}
              </span>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-deepMaroon bg-creamToba hover:bg-goldToba/40 border border-goldToba/60 rounded-lg transition"
                >
                  <Shield className="w-3.5 h-3.5 text-ulosRed" />
                  <span>Admin</span>
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-charcoalToba hover:bg-ulosRed rounded-lg transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3.5 py-1.5 text-sm font-semibold text-gray-700 hover:text-ulosRed transition"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-semibold text-white bg-ulosRed hover:bg-deepMaroon rounded-lg transition shadow-sm"
              >
                Daftar
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Buka menu navigasi"
          className="lg:hidden p-2 rounded-lg border border-gray-200 text-charcoalToba hover:bg-warmGray"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-gray-200 px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-2 text-sm font-medium text-gray-700">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  isActive
                    ? 'py-1.5 text-ulosRed font-semibold'
                    : 'py-1.5 hover:text-ulosRed'
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center gap-2">
            {user ? (
              <>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-creamToba text-deepMaroon border border-goldToba/60 text-xs font-semibold"
                  >
                    <Shield className="w-3.5 h-3.5 text-ulosRed" />
                    <span>Admin</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex-1 py-2 px-3 rounded-lg bg-charcoalToba text-white text-xs font-semibold"
                >
                  Keluar ({displayName})
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 px-3 rounded-lg border border-gray-200 text-xs font-semibold text-charcoalToba"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 px-3 rounded-lg bg-ulosRed text-white text-xs font-semibold"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}