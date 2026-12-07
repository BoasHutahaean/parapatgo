import { useMemo, useState } from 'react'
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  MessageCircle,
  QrCode,
  RefreshCw,
  XCircle,
} from 'lucide-react'
import {
  buildWhatsappUrl,
  formatBookingCode,
  formatDateTimeID,
  formatPaymentCodeDisplay,
  formatRupiah,
  getOrderTotal,
  KIND_LABELS,
  normalizeOrderStatus,
  normalizePaymentStatus,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
} from '../lib/paymentUtils'

const FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'pending_approval', label: 'Menunggu Persetujuan' },
  { id: 'pending_verification', label: 'Perlu Verifikasi Bayar' },
  { id: 'approved_unpaid', label: 'Menunggu Pembayaran' },
  { id: 'paid', label: 'Lunas' },
  { id: 'closed', label: 'Ditolak / Dibatalkan' },
]

function OrderAdminCard({ item, submitting, onApprove, onReject, onConfirmPaid }) {
  const status = normalizeOrderStatus(item.status)
  const paymentStatus = normalizePaymentStatus(item.payment_status, status)
  const statusMeta = ORDER_STATUS_META[status] || ORDER_STATUS_META.pending_approval
  const paymentMeta = PAYMENT_STATUS_META[paymentStatus] || PAYMENT_STATUS_META.unpaid
  const details = item.details || {}
  const activeTotal = getOrderTotal(item)
  const bookingCode = formatBookingCode(item)

  const [finalPriceInput, setFinalPriceInput] = useState(String(activeTotal))
  const [adminNoteInput, setAdminNoteInput] = useState(item.admin_note || '')

  const bookingDate = [details.start_date, details.end_date ? `s/d ${details.end_date}` : '', details.start_time]
    .filter(Boolean)
    .join(' · ')
  const waUrl = buildWhatsappUrl(
    item.customer_phone,
    `Halo ${item.customer_name}, kami dari Admin PARAPATGO! terkait pesanan ${bookingCode} (${item.item_name}).`
  )
  const itineraryDaysCount = Array.isArray(details.itinerary?.days) ? details.itinerary.days.length : 0
  const itineraryActivitiesCount = Array.isArray(details.itinerary?.activities)
    ? details.itinerary.activities.length
    : 0

  return (
    <article
      className={`rounded-2xl border p-4 sm:p-5 transition ${
        paymentStatus === 'pending_verification'
          ? 'border-tobaTeal bg-teal-50/30 shadow-sm'
          : status === 'pending_approval'
            ? 'border-goldToba/80 bg-creamToba/25'
            : 'border-gray-200 bg-white'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-charcoalToba px-2 py-0.5 font-mono text-[11px] font-bold text-goldToba">
              {bookingCode}
            </span>
            <span className="rounded-md bg-warmGray px-2 py-0.5 text-[11px] font-semibold text-tobaTeal">
              {KIND_LABELS[item.kind] || item.kind}
            </span>
            <span className="text-[11px] text-gray-500">
              Dibuat {formatDateTimeID(item.created_at)}
            </span>
          </div>
          <h3 className="mt-1.5 font-heading text-base font-extrabold text-charcoalToba">
            {item.item_name}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${statusMeta.badgeClass}`}>
            {statusMeta.label}
          </span>
          {(status === 'approved_unpaid' || status === 'paid') && (
            <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${paymentMeta.badgeClass}`}>
              {paymentMeta.label}
            </span>
          )}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-2 text-xs text-gray-700 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-bold text-charcoalToba">{item.customer_name}</span>
            <span className="text-gray-500">{item.customer_email}</span>
            {item.customer_phone && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>{item.customer_phone}</span>
              </a>
            )}
          </div>

          <p className="text-gray-600">
            <strong>Jadwal & Tamu:</strong> {bookingDate || 'Belum dicantumkan'} · {details.guest_count || 1} orang
            {Number(details.room_count) > 1 ? ` · ${details.room_count} kamar` : ''}
          </p>

          {item.kind === 'itinerary' && itineraryDaysCount > 0 && (
            <p className="text-gray-600">
              <strong>Ringkasan Itinerary:</strong> {itineraryDaysCount} hari perjalanan · {itineraryActivitiesCount} aktivitas terencana
            </p>
          )}

          {Array.isArray(details.menu_items) && details.menu_items.length > 0 && (
            <p className="text-gray-600">
              <strong>Menu Prapesan:</strong> {details.menu_items.join(', ')}
            </p>
          )}

          {details.notes && (
            <p className="rounded-lg bg-warmGray px-3 py-2 text-gray-700">
              <strong>Catatan Customer:</strong> {details.notes}
            </p>
          )}

          {item.payment_method && (
            <div className="rounded-xl border border-tobaTeal/30 bg-white p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-charcoalToba">
                  <CreditCard className="h-4 w-4 text-tobaTeal" />
                  <span>Metode Dipilih: {item.payment_method}</span>
                  <span className="rounded bg-warmGray px-1.5 py-0.5 text-[10px] uppercase text-gray-600">
                    {item.payment_channel}
                  </span>
                </div>
                {paymentStatus === 'pending_verification' && (
                  <span className="text-[11px] font-bold text-lakeBlue">
                    Customer sudah klik &ldquo;Saya Sudah Bayar&rdquo;
                  </span>
                )}
              </div>
              {item.payment_code && (
                <p className="mt-1 font-mono text-xs text-gray-700">
                  Kode / VA: <strong>{formatPaymentCodeDisplay(item.payment_code)}</strong>
                </p>
              )}
            </div>
          )}

          {item.admin_note && status !== 'pending_approval' && (
            <p className="rounded-lg border border-goldToba/40 bg-creamToba/60 px-3 py-2 text-deepMaroon">
              <strong>Catatan Admin:</strong> {item.admin_note}
            </p>
          )}
        </div>

        <div className="space-y-3 rounded-xl border border-gray-200 bg-warmGray/60 p-3.5 lg:col-span-5">
          <div className="flex items-baseline justify-between gap-2 border-b border-gray-200 pb-2.5">
            <div>
              <p className="text-[11px] text-gray-500">
                {item.final_total !== null && item.final_total !== undefined
                  ? 'Total Final Dikonfirmasi'
                  : 'Total Estimasi Indikatif'}
              </p>
              <p className="font-heading text-lg font-extrabold text-ulosRed">
                {formatRupiah(activeTotal)}
              </p>
              {item.final_total !== null &&
                item.final_total !== undefined &&
                Number(item.final_total) !== Number(item.estimate_total) && (
                  <p className="text-[11px] text-gray-500">
                    Estimasi awal: {formatRupiah(item.estimate_total)}
                  </p>
                )}
            </div>
            {item.approved_at && (
              <span className="text-[10px] text-gray-500">
                Disetujui: {formatDateTimeID(item.approved_at)}
              </span>
            )}
          </div>

          {status === 'pending_approval' && (
            <div className="space-y-2.5">
              <label className="block text-[11px] font-bold text-charcoalToba">
                Penyesuaian Harga Final (Rp, opsional)
                <input
                  type="number"
                  min="0"
                  value={finalPriceInput}
                  onChange={(e) => setFinalPriceInput(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs"
                />
              </label>
              <label className="block text-[11px] font-bold text-charcoalToba">
                Catatan Konfirmasi / Ketersediaan (opsional)
                <textarea
                  rows="2"
                  value={adminNoteInput}
                  onChange={(e) => setAdminNoteInput(e.target.value)}
                  placeholder="Contoh: Unit tersedia, silakan lanjutkan pembayaran sebelum 24 jam."
                  className="mt-1 block w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs"
                />
              </label>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() =>
                    onApprove(item.id, {
                      admin_note: adminNoteInput,
                      final_total: finalPriceInput,
                    })
                  }
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-tobaTeal px-3 py-2 text-xs font-bold text-white transition hover:bg-lakeBlue disabled:opacity-60"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Setujui Pesanan</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => onReject(item.id, { admin_note: adminNoteInput })}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-bold text-ulosRed transition hover:bg-red-50 disabled:opacity-60"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  <span>Tolak</span>
                </button>
              </div>
            </div>
          )}

          {status === 'approved_unpaid' && (
            <div className="space-y-2.5">
              <label className="block text-[11px] font-bold text-charcoalToba">
                Catatan Admin (opsional)
                <input
                  type="text"
                  value={adminNoteInput}
                  onChange={(e) => setAdminNoteInput(e.target.value)}
                  placeholder="Catatan verifikasi atau info check-in..."
                  className="mt-1 block w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => onConfirmPaid(item.id, { admin_note: adminNoteInput })}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-ulosRed px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-deepMaroon disabled:opacity-60"
                >
                  <BadgeCheck className="h-4 w-4 text-goldToba" />
                  <span>Konfirmasi Lunas</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => onReject(item.id, { admin_note: adminNoteInput })}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-bold text-ulosRed transition hover:bg-red-50 disabled:opacity-60"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  <span>Tolak</span>
                </button>
              </div>
              <p className="text-[11px] text-gray-500">
                Klik <strong>Konfirmasi Lunas</strong> setelah dana masuk untuk mengaktifkan E-Voucher QR Code customer.
              </p>
            </div>
          )}

          {status === 'paid' && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              <QrCode className="h-4 w-4 shrink-0 text-emerald-700" />
              <div>
                <p className="font-bold">E-Voucher QR Code Aktif</p>
                <p className="text-[11px]">Lunas pada {formatDateTimeID(item.paid_at)}</p>
              </div>
            </div>
          )}

          {(status === 'rejected' || status === 'cancelled') && (
            <p className="text-xs text-gray-500">
              Pesanan telah {status === 'rejected' ? 'ditolak oleh admin' : 'dibatalkan oleh customer'}.
            </p>
          )}
        </div>
      </div>
    </article>
  )
}

export default function AdminOrdersPanel({
  records,
  loading,
  submitting,
  feedback,
  onRefresh,
  onApprove,
  onReject,
  onConfirmPaid,
}) {
  const [filter, setFilter] = useState('all')

  const stats = useMemo(() => {
    let pendingApproval = 0
    let pendingVerification = 0
    let awaitingPayment = 0
    let paid = 0
    for (const row of records) {
      const status = normalizeOrderStatus(row.status)
      const paymentStatus = normalizePaymentStatus(row.payment_status, status)
      if (status === 'pending_approval') pendingApproval += 1
      else if (status === 'approved_unpaid') {
        awaitingPayment += 1
        if (paymentStatus === 'pending_verification') pendingVerification += 1
      } else if (status === 'paid') paid += 1
    }
    return { pendingApproval, pendingVerification, awaitingPayment, paid }
  }, [records])

  const filteredRecords = useMemo(() => {
    return records.filter((row) => {
      const status = normalizeOrderStatus(row.status)
      const paymentStatus = normalizePaymentStatus(row.payment_status, status)
      if (filter === 'all') return true
      if (filter === 'pending_approval') return status === 'pending_approval'
      if (filter === 'pending_verification') {
        return status === 'approved_unpaid' && paymentStatus === 'pending_verification'
      }
      if (filter === 'approved_unpaid') return status === 'approved_unpaid'
      if (filter === 'paid') return status === 'paid'
      return status === 'rejected' || status === 'cancelled'
    })
  }, [filter, records])

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <h2 className="font-heading text-lg font-extrabold text-charcoalToba">
            Pesanan Masuk ({records.length})
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Tinjau ketersediaan mitra, sesuaikan harga final jika perlu, setujui agar portal pembayaran customer aktif, lalu konfirmasi pelunasan untuk menerbitkan E-Voucher QR.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-warmGray px-3 py-2 text-xs font-bold text-charcoalToba transition hover:border-tobaTeal hover:text-tobaTeal disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Muat Ulang</span>
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-goldToba/50 bg-creamToba/50 p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-deepMaroon">
            <Clock className="h-3.5 w-3.5 text-ulosRed" />
            <span>Perlu Persetujuan</span>
          </p>
          <p className="mt-1 font-heading text-2xl font-extrabold text-charcoalToba">
            {stats.pendingApproval}
          </p>
        </div>
        <div className="rounded-xl border border-tobaTeal/40 bg-teal-50/60 p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-lakeBlue">
            <CreditCard className="h-3.5 w-3.5 text-tobaTeal" />
            <span>Verifikasi Bayar</span>
          </p>
          <p className="mt-1 font-heading text-2xl font-extrabold text-charcoalToba">
            {stats.pendingVerification}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-warmGray p-3">
          <p className="text-[11px] font-bold text-gray-600">Menunggu Bayar</p>
          <p className="mt-1 font-heading text-2xl font-extrabold text-charcoalToba">
            {stats.awaitingPayment}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800">
            <BadgeCheck className="h-3.5 w-3.5 text-emerald-700" />
            <span>Lunas (E-Voucher)</span>
          </p>
          <p className="mt-1 font-heading text-2xl font-extrabold text-emerald-900">
            {stats.paid}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((entry) => {
          const active = filter === entry.id
          return (
            <button
              key={entry.id}
              type="button"
              onClick={() => setFilter(entry.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                active
                  ? 'bg-charcoalToba text-goldToba'
                  : 'border border-gray-200 bg-white text-gray-600 hover:border-tobaTeal hover:text-tobaTeal'
              }`}
            >
              {entry.label}
            </button>
          )
        })}
      </div>

      {feedback.message && (
        <p
          className={`mt-4 rounded-xl border p-3 text-xs ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
        >
          {feedback.message}
        </p>
      )}

      <div className="mt-4">
        {loading ? (
          <p className="text-sm text-gray-500">Memuat pesanan masuk...</p>
        ) : filteredRecords.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gray-200 p-6 text-center text-sm text-gray-500">
            Tidak ada pesanan pada filter ini.
          </p>
        ) : (
          <div className="space-y-4">
            {filteredRecords.map((item) => (
              <OrderAdminCard
                key={item.id}
                item={item}
                submitting={submitting}
                onApprove={onApprove}
                onReject={onReject}
                onConfirmPaid={onConfirmPaid}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
