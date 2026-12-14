import { createPortal } from 'react-dom'
import { QRCodeSVG } from 'qrcode.react'
import { BadgeCheck, Calendar, Printer, Users, X } from 'lucide-react'
import {
  buildEVoucherPayload,
  formatBookingCode,
  formatDateTimeID,
  formatRupiah,
  getOrderTotal,
  KIND_LABELS,
} from '../lib/paymentUtils'

export default function EVoucherModal({ order, onClose }) {
  const details = order?.details || {}
  const bookingCode = formatBookingCode(order)
  const total = getOrderTotal(order)
  const voucherPayload = buildEVoucherPayload(order)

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
        aria-labelledby="evoucher-title"
        className="my-auto flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-goldToba/60 bg-white shadow-2xl"
      >
        <div className="ulos-stripe w-full shrink-0" />

        <div className="flex items-start justify-between gap-3 bg-charcoalToba px-5 py-4 text-white">
          <div>
            <div className="flex items-center gap-2">
              <BadgeCheck className="h-4 w-4 text-goldToba" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-goldToba">
                E-VOUCHER RESMI PARAPATGO!
              </span>
            </div>
            <h2 id="evoucher-title" className="mt-1 font-heading text-lg font-extrabold">
              {bookingCode} · Pembayaran Lunas
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup E-Voucher"
            className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-white hover:bg-ulosRed transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6 space-y-4">
          <div className="flex flex-col items-center rounded-2xl border border-goldToba/60 bg-creamToba/50 p-5 text-center">
            <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
              <QRCodeSVG
                value={voucherPayload}
                size={184}
                level="M"
                includeMargin
                bgColor="#ffffff"
                fgColor="#242326"
              />
            </div>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800 border border-emerald-300">
              <BadgeCheck className="h-3.5 w-3.5" />
              <span>LUNAS & TERVERIFIKASI</span>
            </span>
            <p className="mt-1.5 text-[11px] text-gray-600">
              Tunjukkan QR Code ini kepada mitra atau pemandu PARAPATGO! saat tiba di lokasi.
            </p>
          </div>

          <div className="space-y-2.5 rounded-xl border border-gray-200 bg-warmGray p-4 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">Layanan</span>
              <span className="text-right font-bold text-charcoalToba">
                {order.item_name} ({KIND_LABELS[order.kind] || order.kind})
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">Nama Pemesan</span>
              <span className="font-bold text-charcoalToba">{order.customer_name}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-gray-500">
                <Calendar className="h-3.5 w-3.5" />
                <span>Jadwal</span>
              </span>
              <span className="text-right font-semibold text-charcoalToba">
                {details.start_date || '-'}
                {details.end_date ? ` s/d ${details.end_date}` : ''}
                {details.start_time ? ` · ${details.start_time}` : ''}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-gray-500">
                <Users className="h-3.5 w-3.5" />
                <span>Peserta</span>
              </span>
              <span className="font-semibold text-charcoalToba">
                {details.guest_count || 1} orang
                {Number(details.room_count) > 1 ? ` · ${details.room_count} kamar` : ''}
              </span>
            </div>
            <div className="flex justify-between gap-2 border-t border-gray-200 pt-2">
              <span className="text-gray-500">Metode Bayar</span>
              <span className="font-semibold text-tobaTeal">
                {order.payment_method || 'Terkonfirmasi Admin'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">Total Dibayar</span>
              <span className="font-heading text-sm font-extrabold text-ulosRed">
                {formatRupiah(total)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">Waktu Lunas</span>
              <span className="text-gray-700">{formatDateTimeID(order.paid_at)}</span>
            </div>
          </div>

          {order.admin_note && (
            <div className="rounded-xl border border-goldToba/50 bg-creamToba/70 px-3.5 py-2.5 text-xs text-deepMaroon">
              <strong>Info Admin:</strong> {order.admin_note}
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-bold text-charcoalToba hover:border-tobaTeal hover:text-tobaTeal"
            >
              <Printer className="h-4 w-4" />
              <span>Cetak / Simpan PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl bg-ulosRed px-4 py-2.5 text-xs font-bold text-white hover:bg-deepMaroon"
            >
              Tutup
            </button>
          </div>
        </div>
      </section>
    </div>,
    document.body
  )
}
