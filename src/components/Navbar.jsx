import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Menu, Shield, X } from 'lucide-react'
import { api } from '../lib/api'
import { normalizeOrderStatus, normalizePaymentStatus } from '../lib/paymentUtils'
import Logo from './Logo'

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
  const location = useLocation()
  const [user, setUser] = useState(null)
  const [readyToPayCount, setReadyToPayCount] = useState(0)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    let active = true
    let unsubscribeBookings = () => {}

    const syncPendingPayments = async (currentUser) => {
      if (!currentUser || currentUser.role === 'admin') {
        if (active) setReadyToPayCount(0)
        return
      }
      try {
        const rows = await api.bookings.list()
        if (!active) return
        const count = rows.filter((row) => {
          const status = normalizeOrderStatus(row.status)
          const paymentStatus = normalizePaymentStatus(row.payment_status, status)
          return status === 'approved_unpaid' && paymentStatus === 'unpaid'
        }).length
        setReadyToPayCount(count)
      } catch {
        // Abaikan jika tabel belum tersedia
      }
    }

    const refreshUser = () => api.auth.me()
      .then((currentUser) => {
        if (!active) return
        setUser(currentUser)
        setAuthError('')
        unsubscribeBookings()
        if (currentUser && currentUser.role !== 'admin') {
          syncPendingPayments(currentUser)
          unsubscribeBookings = api.bookings.subscribeToChanges(() => {
            syncPendingPayments(currentUser)
          }, currentUser.id)
        } else {
          setReadyToPayCount(0)
        }
      })
      .catch((error) => {
        if (active) setAuthError(error.message)
      })

    refreshUser()
    window.addEventListener('parapatgo:auth-changed', refreshUser)
    return () => {
      active = false
      unsubscribeBookings()
      window.removeEventListener('parapatgo:auth-changed', refreshUser)
    }
  }, [])

  async function handleLogout() {
    try {
      await api.auth.logout()
      setUser(null)
      setAuthError('')
      setMobileOpen(false)
      navigate('/login')
    } catch (error) {
      setAuthError(error.message)
    }
  }

  const isAdmin = user?.role === 'admin'
  const displayName = user?.full_name || user?.email?.split('@')[0] || 'Pengguna'

  function isActiveRoute(item) {
    return location.pathname === item.to
  }

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <Logo className="h-10 w-10" alt="" />
          <span className="font-heading font-extrabold text-lg tracking-tight text-ulosRed">
            PARAPATGO!
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-gray-600">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={isActiveRoute(item) ? 'page' : undefined}
              className={
                isActiveRoute(item)
                  ? 'text-ulosRed font-semibold transition'
                  : 'hover:text-ulosRed transition'
              }
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden sm:flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              <span className="text-xs font-semibold text-charcoalToba bg-warmGray px-3 py-1.5 rounded-lg border border-gray-200">
                {isAdmin ? 'Admin · ' : 'Halo, '}
                {displayName}
              </span>
              {!isAdmin && (
                <Link
                  to="/pesanan"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-charcoalToba hover:text-ulosRed"
                >
                  <span>Pesanan</span>
                  {readyToPayCount > 0 && (
                    <span className="rounded-full bg-ulosRed px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                      {readyToPayCount}
                    </span>
                  )}
                </Link>
              )}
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
          aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          className="lg:hidden cursor-pointer rounded-lg border border-gray-200 p-2 text-charcoalToba hover:bg-warmGray active:bg-gray-200"
        >
          {mobileOpen ? (
            <X aria-hidden="true" className="w-5 h-5" />
          ) : (
            <Menu aria-hidden="true" className="w-5 h-5" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div id="mobile-nav-menu" className="lg:hidden bg-white border-t border-gray-200 px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-2 text-sm font-medium text-gray-700">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                aria-current={isActiveRoute(item) ? 'page' : undefined}
                className={
                  isActiveRoute(item)
                    ? 'py-1.5 text-ulosRed font-semibold'
                    : 'py-1.5 hover:text-ulosRed'
                }
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center gap-2">
            {user ? (
              <>
                {!isAdmin && (
                  <Link
                    to="/pesanan"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 py-2 px-3 text-center text-xs font-semibold text-charcoalToba"
                  >
                    <span>Pesanan</span>
                    {readyToPayCount > 0 && (
                      <span className="rounded-full bg-ulosRed px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                        {readyToPayCount}
                      </span>
                    )}
                  </Link>
                )}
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
      {authError && (
        <p className="bg-red-50 px-4 py-2 text-center text-xs text-red-700" role="alert">
          Status akun tidak dapat dimuat: {authError}
        </p>
      )}
    </>
  )
}