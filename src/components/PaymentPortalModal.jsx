import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { QRCodeSVG } from 'qrcode.react'
import {
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  QrCode,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react'
import { api } from '../lib/api'
import {
  buildQrisPayload,
  findPaymentMethod,
  formatBookingCode,
  formatPaymentCodeDisplay,
  formatRupiah,
  generatePaymentCode,
  getOrderTotal,
  getPaymentDeadlineLabel,
  getPaymentInstructions,
  normalizePaymentStatus,
  PAYMENT_CATEGORIES,
} from '../lib/paymentUtils'

const CATEGORY_ICONS = {
  qris: QrCode,
  ewallet: Wallet,
  mbanking: Building2,
}

export default function PaymentPortalModal({ order, onClose, onSubmitted }) {
  const initialMethodId = findPaymentMethod(order?.payment_method)
    ? order.payment_method
    : 'QRIS'
  const [selectedMethodId, setSelectedMethodId] = useState(initialMethodId)
  const [copiedField, setCopiedField] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const total = getOrderTotal(order)
  const amountFormatted = formatRupiah(total)
  const bookingCode = formatBookingCode(order)
  const deadlineLabel = getPaymentDeadlineLabel(order)
  const currentPaymentStatus = normalizePaymentStatus(order?.payment_status, order?.status)

  const selectedMethod = useMemo(
    () => findPaymentMethod(selectedMethodId) || findPaymentMethod('QRIS'),
    [selectedMethodId]
  )

  const paymentCode = useMemo(
    () => generatePaymentCode(order, selectedMethod.id),
    [order, selectedMethod.id]
  )

  const qrisPayload = useMemo(
    () => buildQrisPayload(order, total, paymentCode),
    [order, total, paymentCode]
  )

  const instructions = useMemo(
    () => getPaymentInstructions(selectedMethod.id, paymentCode, amountFormatted),
    [selectedMethod.id, paymentCode, amountFormatted]
  )

  async function copyValue(value, fieldKey) {
    try {
      await navigator.clipboard.writeText(String(value))
      setCopiedField(fieldKey)
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === fieldKey ? '' : prev))
      }, 2000)
    } catch {
      setError('Gagal menyalin otomatis. Silakan salin nomor secara manual.')
    }
  }

  async function handleConfirmPaid() {
    setSubmitting(true)
    setError('')
    try {
      const updated = await api.bookings.submitPayment(order.id, {
        payment_method: selectedMethod.id,
        payment_channel: selectedMethod.channel,
        payment_code: paymentCode,
      })
      onSubmitted?.(updated)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 px-3 py-4 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-portal-title"
        className="my-auto flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-goldToba/40 bg-white shadow-2xl"
      >
        <div className="ulos-stripe w-full shrink-0" />

        <div className="flex items-start justify-between gap-4 bg-charcoalToba px-5 py-4 text-white sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-goldToba px-2 py-0.5 font-mono text-[11px] font-extrabold text-charcoalToba">
                {bookingCode}
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-goldToba">
                PORTAL PEMBAYARAN PARAPATGO!
              </span>
            </div>
            <h2 id="payment-portal-title" className="mt-1 font-heading text-lg font-extrabold sm:text-xl">
              Pilih Metode Pembayaran
            </h2>
            <p className="mt-0.5 truncate text-xs text-gray-300">
              {order.item_name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup portal pembayaran"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10 text-white hover:bg-ulosRed transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-goldToba/50 bg-creamToba/60 p-4 sm:grid-cols-3 sm:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-deepMaroon">
                Total Tagihan
              </p>
              <div className="mt-0.5 flex items-center gap-2">
                <p className="font-heading text-2xl font-extrabold text-ulosRed">
                  {amountFormatted}
                </p>
                <button
                  type="button"
                  onClick={() => copyValue(Math.round(total), 'amount')}
                  className="inline-flex items-center gap-1 rounded-md border border-goldToba/70 bg-white px-2 py-1 text-[11px] font-semibold text-charcoalToba hover:border-ulosRed"
                >
                  {copiedField === 'amount' ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="text-xs text-deepMaroon">
              <p className="flex items-center gap-1.5 font-bold">
                <Clock className="h-3.5 w-3.5 text-ulosRed" />
                <span>Batas Waktu Bayar</span>
              </p>
              <p className="mt-0.5 text-charcoalToba font-medium">{deadlineLabel}</p>
            </div>

            <div className="text-xs text-deepMaroon">
              <p className="flex items-center gap-1.5 font-bold">
                <ShieldCheck className="h-3.5 w-3.5 text-tobaTeal" />
                <span>Status Konfirmasi</span>
              </p>
              <p className="mt-0.5 font-semibold text-tobaTeal">
                {currentPaymentStatus === 'pending_verification'
                  ? `Menunggu Verifikasi (${order.payment_method})`
                  : 'Disetujui Admin · Siap Dibayar'}
              </p>
            </div>
          </div>

          {order.admin_note && (
            <div className="rounded-xl border border-tobaTeal/30 bg-teal-50/60 px-4 py-3 text-xs text-charcoalToba">
              <strong className="text-tobaTeal">Catatan Admin:</strong> {order.admin_note}
            </div>
          )}

          {currentPaymentStatus === 'pending_verification' && (
            <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-lakeBlue">
              Konfirmasi pembayaran via <strong>{order.payment_method}</strong> telah dikirim. Admin sedang memverifikasi dana Anda. Jika ingin mengganti metode, Anda masih dapat memilih ulang di bawah.
            </div>
          )}

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700" role="alert">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left: 3 categories */}
            <div className="space-y-4 lg:col-span-6">
              {PAYMENT_CATEGORIES.map((category) => {
                const Icon = CATEGORY_ICONS[category.channel] || Smartphone
                return (
                  <div
                    key={category.channel}
                    className="rounded-xl border border-gray-200 bg-warmGray/50 p-3.5"
                  >
                    <div className="mb-2.5 flex items-center gap-2">
                      <span className="grid h-7 w-7 place-items-center rounded-lg bg-charcoalToba text-goldToba">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <h3 className="font-heading text-xs font-extrabold text-charcoalToba">
                          {category.title}
                        </h3>
                        <p className="text-[11px] text-gray-500">{category.subtitle}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {category.methods.map((method) => {
                        const active = selectedMethod.id === method.id
                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => setSelectedMethodId(method.id)}
                            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
                              active
                                ? 'border-ulosRed bg-white ring-2 ring-ulosRed/20 shadow-sm'
                                : 'border-gray-200 bg-white hover:border-tobaTeal'
                            } ${category.methods.length === 1 || method.id === 'Bank Lainnya' ? 'sm:col-span-2' : ''}`}
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-extrabold text-charcoalToba">
                                {method.name}
                              </p>
                              <p className="text-[10px] font-semibold text-tobaTeal">
                                {method.channel === 'qris'
                                  ? 'QR Code Dinamis'
                                  : `Prefix ${method.prefix}`}
                              </p>
                            </div>
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                active
                                  ? 'bg-ulosRed text-white'
                                  : 'bg-creamToba text-deepMaroon'
                              }`}
                            >
                              {method.badge}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Right: Selected method details + VA / QR + Instructions */}
            <div className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 lg:col-span-6">
              <div className="space-y-4">
                <div className="border-b border-gray-100 pb-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-tobaTeal">
                    {selectedMethod.categoryTitle}
                  </span>
                  <h3 className="mt-0.5 font-heading text-base font-extrabold text-charcoalToba">
                    {selectedMethod.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-gray-600">{selectedMethod.description}</p>
                </div>

                {selectedMethod.channel === 'qris' ? (
                  <div className="flex flex-col items-center rounded-xl border border-goldToba/60 bg-creamToba/40 p-4 text-center">
                    <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
                      <QRCodeSVG
                        value={qrisPayload}
                        size={180}
                        level="M"
                        includeMargin
                        bgColor="#ffffff"
                        fgColor="#242326"
                      />
                    </div>
                    <p className="mt-2.5 font-heading text-xs font-extrabold text-charcoalToba">
                      PARAPATGO! · QRIS ALL PAYMENT
                    </p>
                    <p className="text-[11px] text-gray-600">
                      Nominal: <strong className="text-ulosRed">{amountFormatted}</strong>
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <code className="rounded bg-white px-2 py-1 font-mono text-[11px] text-charcoalToba border border-gray-200">
                        {paymentCode}
                      </code>
                      <button
                        type="button"
                        onClick={() => copyValue(paymentCode, 'code')}
                        className="inline-flex items-center gap-1 rounded-lg bg-charcoalToba px-2.5 py-1 text-[11px] font-bold text-goldToba hover:bg-deepMaroon"
                      >
                        {copiedField === 'code' ? (
                          <>
                            <Check className="h-3 w-3" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Salin Kode</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-tobaTeal/40 bg-warmGray p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-tobaTeal">
                      {selectedMethod.accountLabel}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-3">
                      <span className="font-mono text-base font-extrabold tracking-wider text-charcoalToba sm:text-lg">
                        {formatPaymentCodeDisplay(paymentCode)}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyValue(paymentCode, 'code')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-tobaTeal px-3 py-1.5 text-xs font-bold text-white transition hover:bg-lakeBlue"
                      >
                        {copiedField === 'code' ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Tersalin!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Salin Nomor</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-2 text-[11px] text-gray-600">
                      Atas Nama: <strong>PARAPATGO! Wisata Danau Toba</strong>
                    </p>
                  </div>
                )}

                <div>
                  <h4 className="text-xs font-extrabold text-charcoalToba">
                    Panduan Pembayaran Singkat
                  </h4>
                  <ol className="mt-2 space-y-1.5 text-xs text-gray-600 list-decimal pl-4">
                    {instructions.map((step, index) => (
                      <li key={index} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="mt-5 space-y-2 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmPaid}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ulosRed px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-deepMaroon disabled:opacity-60"
                >
                  <CheckCircle2 className="h-4 w-4 text-goldToba" />
                  <span>
                    {submitting
                      ? 'Menyimpan konfirmasi pembayaran...'
                      : 'Saya Sudah Bayar'}
                  </span>
                </button>
                <p className="text-center text-[11px] text-gray-500">
                  Setelah diklik, admin akan memverifikasi pembayaran dan mengaktifkan E-Voucher QR Code Anda.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>,
    document.body
  )
}
