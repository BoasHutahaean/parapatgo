import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'

const formatRupiah = (amount) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0))

const STATUS_LABELS = {
  pending: 'Menunggu konfirmasi',
  confirmed: 'Dikonfirmasi',
  declined: 'Ditolak',
  cancelled: 'Dibatalkan',
}

const KIND_LABELS = {
  hotel: 'Penginapan',
  culinary: 'Reservasi kuliner',
  boat: 'Sewa kapal',
  package: 'Paket wisata',
  itinerary: 'Itinerary',
}

export default function Orders() {
  const [user, setUser] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState(null)
  const [error, setError] = useState('')

  async function loadOrders(showLoading = true) {
    if (showLoading) {
      setLoading(true)
      setError('')
    }
    try {
      const currentUser = await api.auth.me()
      setUser(currentUser)
      if (currentUser) setOrders(await api.bookings.list())
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    api.auth.me()
      .then(async (currentUser) => {
        if (!active) return
        setUser(currentUser)
        if (currentUser) setOrders(await api.bookings.list())
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  async function cancelOrder(id) {
    setSavingId(id)
    setError('')
    try {
      await api.bookings.updateStatus(id, 'cancelled')
      await loadOrders()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div>
      <header className="bg-charcoalToba py-10 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-[11px] font-bold uppercase tracking-widest text-goldToba">
            AKUN PARAPATGO
          </span>
          <h1 className="mt-1 font-heading text-3xl font-extrabold">Pesanan Saya</h1>
          <p className="mt-1 text-sm text-gray-300">
            Pantau status permintaan dan konfirmasi dari admin.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {error && (
          <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
        {loading ? (
          <p className="text-sm text-gray-500">Memuat pesanan...</p>
        ) : !user ? (
          <section className="rounded-xl border border-gray-200 bg-white p-8 text-center">
            <p className="text-sm text-gray-600">Masuk untuk melihat pesanan yang terhubung ke akun Anda.</p>
            <Link to="/login" className="mt-4 inline-flex rounded-lg bg-ulosRed px-4 py-2 text-sm font-semibold text-white">
              Masuk
            </Link>
          </section>
        ) : orders.length === 0 ? (
          <section className="rounded-xl border border-gray-200 bg-white p-8 text-center">
            <p className="text-sm text-gray-600">Belum ada permintaan pemesanan untuk akun ini.</p>
            <Link to="/hotel" className="mt-4 inline-flex rounded-lg bg-ulosRed px-4 py-2 text-sm font-semibold text-white">
              Jelajahi layanan
            </Link>
          </section>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const details = order.details || {}
              return (
                <article key={order.id} className="rounded-xl border border-gray-200 bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-tobaTeal">
                        {KIND_LABELS[order.kind] || order.kind} · #{order.id}
                      </p>
                      <h2 className="mt-1 font-heading text-lg font-bold text-charcoalToba">
                        {order.item_name}
                      </h2>
                      <p className="mt-1 text-xs text-gray-600">
                        {details.start_date || 'Tanggal belum dicantumkan'}
                        {details.end_date ? ` — ${details.end_date}` : ''}
                        {details.start_time ? ` · ${details.start_time}` : ''}
                        {` · ${details.guest_count || 1} orang`}
                        {Number(details.room_count) > 1 ? ` · ${details.room_count} kamar` : ''}
                      </p>
                    </div>
                    <span className="rounded-full bg-creamToba px-3 py-1 text-xs font-semibold text-deepMaroon">
                      {STATUS_LABELS[order.status] || order.status}
                    </span>
                  </div>
                  {details.notes && <p className="mt-3 text-sm text-gray-600">{details.notes}</p>}
                  {Array.isArray(details.menu_items) && details.menu_items.length > 0 && (
                    <p className="mt-2 text-xs text-gray-600">
                      Menu diminta: {details.menu_items.join(', ')}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                    <div>
                      <p className="text-[11px] text-gray-500">Estimasi, bukan tagihan</p>
                      <p className="font-heading font-extrabold text-ulosRed">{formatRupiah(order.estimate_total)}</p>
                    </div>
                    {order.status === 'pending' && (
                      <button
                        type="button"
                        disabled={savingId === order.id}
                        onClick={() => cancelOrder(order.id)}
                        className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-red-300 hover:text-red-700 disabled:opacity-60"
                      >
                        {savingId === order.id ? 'Membatalkan...' : 'Batalkan permintaan'}
                      </button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
