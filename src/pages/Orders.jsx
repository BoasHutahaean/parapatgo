import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import {
  BadgeCheck,
  Clock,
  CreditCard,
  QrCode,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { api } from '../lib/api'
import PaymentPortalModal from '../components/PaymentPortalModal'
import EVoucherModal from '../components/EVoucherModal'
import {
  buildEVoucherPayload,
  formatBookingCode,
  formatDateTimeID,
  formatPaymentCodeDisplay,
  formatRupiah,
  getOrderTotal,
  getPaymentDeadlineLabel,
  KIND_LABELS,
  normalizeOrderStatus,
  normalizePaymentStatus,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
} from '../lib/paymentUtils'

export default function Orders() {
  const [user, setUser] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [savingId, setSavingId] = useState(null)
  const [paymentModalOrder, setPaymentModalOrder] = useState(null)
  const [voucherModalOrder, setVoucherModalOrder] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [error, setError] = useState('')

  const autoOpenedIdsRef = useRef(new Set())

  const maybeAutoOpenPayment = useCallback((rows) => {
    const newlyApproved = (rows || []).find((order) => {
      const status = normalizeOrderStatus(order.status)
      const paymentStatus = normalizePaymentStatus(order.payment_status, status)
      return (
        status === 'approved_unpaid' &&
        paymentStatus === 'unpaid' &&
        !autoOpenedIdsRef.current.has(order.id)
      )
    })

    if (newlyApproved) {
      autoOpenedIdsRef.current.add(newlyApproved.id)
      setPaymentModalOrder((current) => current || newlyApproved)
    }
  }, [])

  const loadOrders = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true)
      setError('')
    } else {
      setRefreshing(true)
    }

    try {
      const currentUser = await api.auth.me()
      setUser(currentUser)
      if (currentUser) {
        const rows = await api.bookings.list()
        setOrders(rows)
        maybeAutoOpenPayment(rows)
      } else {
        setOrders([])
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [maybeAutoOpenPayment])

  useEffect(() => {
    let active = true
    api.auth.me()
      .then(async (currentUser) => {
        if (!active) return
        setUser(currentUser)
        if (currentUser) {
          const rows = await api.bookings.list()
          if (!active) return
          setOrders(rows)
          maybeAutoOpenPayment(rows)
        } else {
          setOrders([])
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [maybeAutoOpenPayment])

  useEffect(() => {
    if (!user?.id) return undefined

    const unsubscribe = api.bookings.subscribeToChanges(() => {
      loadOrders(false)
    }, user.id)

    const intervalId = window.setInterval(() => {
      loadOrders(false)
    }, 10000)

    const onFocus = () => loadOrders(false)
    window.addEventListener('focus', onFocus)

    return () => {
      unsubscribe()
      window.clearInterval(intervalId)
      window.removeEventListener('focus', onFocus)
    }
  }, [user?.id, loadOrders])

  async function cancelOrder(id) {
    setSavingId(id)
    setError('')
    setSuccessMessage('')
    try {
      await api.bookings.updateStatus(id, 'cancelled')
      setSuccessMessage('Permintaan pesanan berhasil dibatalkan.')
      await loadOrders(false)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSavingId(null)
    }
  }

  function handlePaymentSubmitted(updatedOrder) {
    setPaymentModalOrder(null)
    setSuccessMessage(
      `Konfirmasi pembayaran via ${updatedOrder.payment_method} untuk ${formatBookingCode(
        updatedOrder
      )} tersimpan. Menunggu verifikasi admin.`
    )
    loadOrders(false)
  }

  return (
    <div>
      <header className="bg-charcoalToba gorga-bg py-10 text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-goldToba">
              AKUN PARAPATGO!
            </span>
            <h1 className="mt-1 font-heading text-3xl font-extrabold">Pesanan Saya</h1>
            <p className="mt-1 text-sm text-gray-300">
              Pantau persetujuan admin, pilih metode pembayaran otomatis, dan akses E-Voucher QR Code resmi.
            </p>
          </div>

          {user && (
            <button
              type="button"
              onClick={() => loadOrders(false)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition hover:border-goldToba hover:text-goldToba disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Menyinkronkan...' : 'Perbarui Status'}</span>
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {user && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-goldToba/40 bg-creamToba/60 px-4 py-2.5 text-xs text-deepMaroon">
            <span className="inline-flex items-center gap-2 font-semibold">
              <span className="h-2 w-2 rounded-full bg-tobaTeal animate-pulse" />
              <span>Status pesanan diperbarui otomatis. Portal pembayaran aktif segera setelah admin menyetujui pesanan.</span>
            </span>
          </div>
        )}

        {successMessage && (
          <p className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800" role="status">
            {successMessage}
          </p>
        )}

        {error && (
          <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <p className="text-sm text-gray-500">Memuat pesanan...</p>
        ) : !user ? (
          <section className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <p className="text-sm text-gray-600">
              Masuk untuk melihat status persetujuan dan pembayaran pesanan Anda.
            </p>
            <Link
              to="/login"
              className="mt-4 inline-flex rounded-xl bg-ulosRed px-5 py-2.5 text-sm font-semibold text-white hover:bg-deepMaroon"
            >
              Masuk
            </Link>
          </section>
        ) : orders.length === 0 ? (
          <section className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <p className="text-sm text-gray-600">Belum ada permintaan pemesanan untuk akun ini.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link
                to="/hotel"
                className="inline-flex rounded-xl bg-ulosRed px-4 py-2.5 text-sm font-semibold text-white hover:bg-deepMaroon"
              >
                Jelajahi Layanan
              </Link>
              <Link
                to="/itinerary"
                className="inline-flex rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-charcoalToba hover:border-tobaTeal"
              >
                Buat Custom Itinerary
              </Link>
            </div>
          </section>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const details = order.details || {}
              const status = normalizeOrderStatus(order.status)
              const paymentStatus = normalizePaymentStatus(order.payment_status, status)
              const statusMeta = ORDER_STATUS_META[status] || ORDER_STATUS_META.pending_approval
              const paymentMeta = PAYMENT_STATUS_META[paymentStatus] || PAYMENT_STATUS_META.unpaid
              const activeTotal = getOrderTotal(order)
              const bookingCode = formatBookingCode(order)

              return (
                <article
                  key={order.id}
                  className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition ${
                    status === 'approved_unpaid'
                      ? 'border-tobaTeal ring-1 ring-tobaTeal/20'
                      : status === 'paid'
                        ? 'border-emerald-300'
                        : 'border-gray-200'
                  }`}
                >
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-charcoalToba px-2 py-0.5 font-mono text-[11px] font-bold text-goldToba">
                            {bookingCode}
                          </span>
                          <span className="text-xs font-bold uppercase tracking-wide text-tobaTeal">
                            {KIND_LABELS[order.kind] || order.kind}
                          </span>
                        </div>
                        <h2 className="mt-1.5 font-heading text-lg font-extrabold text-charcoalToba">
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

                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusMeta.badgeClass}`}>
                          {statusMeta.label}
                        </span>
                        {status === 'approved_unpaid' && (
                          <span className={`rounded-full px-3 py-1 text-xs font-bold ${paymentMeta.badgeClass}`}>
                            {paymentMeta.label}
                          </span>
                        )}
                      </div>
                    </div>

                    {details.notes && (
                      <p className="mt-3 rounded-lg bg-warmGray px-3 py-2 text-xs text-gray-600">
                        Catatan Anda: {details.notes}
                      </p>
                    )}

                    {Array.isArray(details.menu_items) && details.menu_items.length > 0 && (
                      <p className="mt-2 text-xs text-gray-600">
                        Menu diminta: {details.menu_items.join(', ')}
                      </p>
                    )}

                    {order.admin_note && (
                      <div className="mt-3 rounded-xl border border-goldToba/50 bg-creamToba/70 px-3.5 py-2.5 text-xs text-deepMaroon">
                        <strong>Catatan Admin PARAPATGO!:</strong> {order.admin_note}
                      </div>
                    )}

                    {/* Status-specific reactive banner */}
                    {status === 'pending_approval' && (
                      <div className="mt-4 flex items-start gap-3 rounded-xl border border-goldToba/60 bg-creamToba/50 p-3.5 text-xs text-deepMaroon">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-ulosRed" />
                        <div>
                          <p className="font-bold">Menunggu Persetujuan Admin</p>
                          <p className="mt-0.5 leading-relaxed">
                            Admin PARAPATGO! sedang mengecek ketersediaan mitra & mengonfirmasi tarif final. Pilihan metode pembayaran (QRIS, E-Wallet, Virtual Account) akan muncul otomatis setelah disetujui.
                          </p>
                        </div>
                      </div>
                    )}

                    {status === 'approved_unpaid' && (
                      <div className="mt-4 rounded-xl border border-tobaTeal/40 bg-teal-50/50 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 text-xs font-extrabold text-lakeBlue">
                              <ShieldCheck className="h-4 w-4 text-tobaTeal" />
                              <span>
                                {paymentStatus === 'pending_verification'
                                  ? `Konfirmasi Bayar Terkirim (${order.payment_method})`
                                  : 'Pesanan Disetujui Admin · Siap Dibayar'}
                              </span>
                            </p>
                            {paymentStatus === 'pending_verification' ? (
                              <p className="mt-1 text-xs text-gray-700">
                                Nomor/Kode: <strong className="font-mono">{formatPaymentCodeDisplay(order.payment_code)}</strong> · Admin sedang memverifikasi pembayaran Anda agar E-Voucher QR aktif.
                              </p>
                            ) : (
                              <p className="mt-1 text-xs text-gray-600">
                                Batas pembayaran: <strong>{getPaymentDeadlineLabel(order)}</strong>. Pilih QRIS, E-Wallet, atau M-Banking / Virtual Account.
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => setPaymentModalOrder(order)}
                            className="inline-flex items-center gap-2 rounded-xl bg-ulosRed px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-deepMaroon"
                          >
                            <CreditCard className="h-4 w-4 text-goldToba" />
                            <span>
                              {paymentStatus === 'pending_verification'
                                ? 'Lihat / Ganti Metode Bayar'
                                : 'Pilih Metode Pembayaran'}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}

                    {status === 'paid' && (
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                        <div className="flex items-center gap-3.5">
                          <div className="shrink-0 rounded-lg border border-emerald-200 bg-white p-1.5 shadow-sm">
                            <QRCodeSVG
                              value={buildEVoucherPayload(order)}
                              size={64}
                              level="M"
                              bgColor="#ffffff"
                              fgColor="#242326"
                            />
                          </div>
                          <div>
                            <p className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                              <BadgeCheck className="h-4 w-4 text-emerald-700" />
                              <span>E-Voucher QR Code Resmi PARAPATGO! Aktif</span>
                            </p>
                            <p className="mt-1 text-xs text-emerald-800">
                              Dibayar via <strong>{order.payment_method || 'Konfirmasi Admin'}</strong> · Lunas {formatDateTimeID(order.paid_at)}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setVoucherModalOrder(order)}
                          className="inline-flex items-center gap-2 rounded-xl bg-charcoalToba px-4 py-2.5 text-xs font-extrabold text-goldToba transition hover:bg-deepMaroon"
                        >
                          <QrCode className="h-4 w-4" />
                          <span>Buka E-Voucher QR</span>
                        </button>
                      </div>
                    )}

                    {status === 'rejected' && (
                      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-ulosRed">
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>
                          Mohon maaf, pesanan ini belum dapat dipenuhi oleh mitra pada jadwal yang dipilih.
                        </span>
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                      <div>
                        <p className="text-[11px] text-gray-500">
                          {status === 'pending_approval'
                            ? 'Estimasi indikatif (menunggu konfirmasi admin)'
                            : status === 'paid'
                              ? 'Total dibayar'
                              : 'Total tagihan dikonfirmasi'}
                        </p>
                        <p className="font-heading text-lg font-extrabold text-ulosRed">
                          {formatRupiah(activeTotal)}
                        </p>
                      </div>

                      {status === 'pending_approval' && (
                        <button
                          type="button"
                          disabled={savingId === order.id}
                          onClick={() => cancelOrder(order.id)}
                          className="rounded-xl border border-gray-200 px-3.5 py-2 text-xs font-semibold text-gray-700 transition hover:border-red-300 hover:text-red-700 disabled:opacity-60"
                        >
                          {savingId === order.id ? 'Membatalkan...' : 'Batalkan permintaan'}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>

      {paymentModalOrder && (
        <PaymentPortalModal
          order={paymentModalOrder}
          onClose={() => setPaymentModalOrder(null)}
          onSubmitted={handlePaymentSubmitted}
        />
      )}

      {voucherModalOrder && (
        <EVoucherModal
          order={voucherModalOrder}
          onClose={() => setVoucherModalOrder(null)}
        />
      )}
    </div>
  )
}
