import { useMemo, useState } from 'react'
import {
  BadgeCheck,
  Clock,
  Download,
  FileSpreadsheet,
  MessageCircle,
  Radio,
  RefreshCw,
  Search,
  Wallet,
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

const PARAPATGO_COMMISSION_RATE = 0.1

const CATEGORY_OPTIONS = [
  { id: 'all', label: 'Semua Kategori' },
  { id: 'hotel', label: 'Penginapan' },
  { id: 'culinary', label: 'Kuliner' },
  { id: 'boat', label: 'Sewa Kapal' },
  { id: 'package', label: 'Paket Wisata' },
  { id: 'itinerary', label: 'Custom Itinerary' },
]

const STATUS_OPTIONS = [
  { id: 'all', label: 'Semua Status' },
  { id: 'pending_approval', label: 'Menunggu Persetujuan' },
  { id: 'approved_unpaid', label: 'Menunggu Pembayaran' },
  { id: 'pending_verification', label: 'Perlu Verifikasi Bayar' },
  { id: 'paid', label: 'Lunas' },
  { id: 'rejected', label: 'Ditolak' },
  { id: 'cancelled', label: 'Dibatalkan' },
]

const DIRECT_STATUS_CHOICES = [
  { value: 'pending_approval', label: 'Menunggu Persetujuan' },
  { value: 'approved_unpaid', label: 'Disetujui (Belum Bayar)' },
  { value: 'paid', label: 'Lunas' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'cancelled', label: 'Dibatalkan' },
]

function isCommissionEligible(status) {
  return status !== 'rejected' && status !== 'cancelled'
}

function calculateCommission(amount, status) {
  if (!isCommissionEligible(status)) return 0
  return Math.round(Number(amount || 0) * PARAPATGO_COMMISSION_RATE)
}

function summarizeServiceDetail(row) {
  const details = row.details || {}
  const parts = []
  if (row.kind === 'itinerary' && Array.isArray(details.itinerary?.days)) {
    const actCount = Array.isArray(details.itinerary?.activities)
      ? details.itinerary.activities.length
      : 0
    parts.push(`${details.itinerary.days.length} hari · ${actCount} aktivitas`)
  }
  if (Array.isArray(details.menu_items) && details.menu_items.length > 0) {
    parts.push(`Menu: ${details.menu_items.join(', ')}`)
  }
  if (details.notes) {
    parts.push(`Catatan: ${details.notes}`)
  }
  return parts.join(' | ')
}

function summarizeScheduleAndUnits(row) {
  const details = row.details || {}
  const dateText = details.start_date
    ? `${details.start_date}${details.end_date ? ` s/d ${details.end_date}` : ''}`
    : 'Belum dicantumkan'
  const timeText = details.start_time ? ` · ${details.start_time}` : ''
  const guestText = `${details.guest_count || 1} orang`
  const roomText = Number(details.room_count) > 1 ? ` · ${details.room_count} kamar` : ''
  return {
    dateLabel: `${dateText}${timeText}`,
    unitLabel: `${guestText}${roomText}`,
  }
}

export default function AdminRecapTable({
  records,
  loading,
  submitting,
  feedback,
  liveNotice,
  lastSyncedAt,
  onRefresh,
  onDirectStatusChange,
}) {
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState('')

  const filteredRecords = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase()
    return records.filter((row) => {
      const status = normalizeOrderStatus(row.status)
      const paymentStatus = normalizePaymentStatus(row.payment_status, status)

      if (categoryFilter !== 'all' && row.kind !== categoryFilter) return false

      if (statusFilter === 'pending_verification') {
        if (!(status === 'approved_unpaid' && paymentStatus === 'pending_verification')) {
          return false
        }
      } else if (statusFilter !== 'all' && status !== statusFilter) {
        return false
      }

      if (!keyword) return true

      const haystack = [
        formatBookingCode(row),
        String(row.id || ''),
        row.customer_name,
        row.customer_email,
        row.customer_phone,
        KIND_LABELS[row.kind] || row.kind,
        row.item_name,
        row.payment_method,
        row.payment_code,
        row.admin_note,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return haystack.includes(keyword)
    })
  }, [records, searchTerm, categoryFilter, statusFilter])

  const summary = useMemo(() => {
    let totalOrders = records.length
    let pendingOrUnpaidCount = 0
    let paidCount = 0
    let totalTransactionValue = 0
    let totalCommission = 0

    for (const row of records) {
      const status = normalizeOrderStatus(row.status)
      if (status === 'pending_approval' || status === 'approved_unpaid') {
        pendingOrUnpaidCount += 1
      }
      if (status === 'paid') {
        paidCount += 1
      }
      const orderTotal = getOrderTotal(row)
      if (isCommissionEligible(status)) {
        totalTransactionValue += orderTotal
        totalCommission += calculateCommission(orderTotal, status)
      }
    }

    return {
      totalOrders,
      pendingOrUnpaidCount,
      paidCount,
      totalTransactionValue,
      totalCommission,
    }
  }, [records])

  async function handleExportExcel() {
    if (filteredRecords.length === 0) return
    setExporting(true)
    setExportError('')
    try {
      const XLSX = await import('xlsx')
      const rowsForSheet = filteredRecords.map((row, index) => {
        const status = normalizeOrderStatus(row.status)
        const paymentStatus = normalizePaymentStatus(row.payment_status, status)
        const statusMeta = ORDER_STATUS_META[status] || ORDER_STATUS_META.pending_approval
        const paymentMeta = PAYMENT_STATUS_META[paymentStatus] || PAYMENT_STATUS_META.unpaid
        const { dateLabel, unitLabel } = summarizeScheduleAndUnits(row)
        const totalAmount = getOrderTotal(row)
        const commission = calculateCommission(totalAmount, status)

        return {
          No: index + 1,
          'Waktu Pesan': formatDateTimeID(row.created_at),
          'Kode Pesanan': formatBookingCode(row),
          'Nama Pemesan': row.customer_name || '-',
          'No. HP / WhatsApp': row.customer_phone || '-',
          Email: row.customer_email || '-',
          'Kategori Layanan': KIND_LABELS[row.kind] || row.kind || '-',
          'Detail Layanan / Paket': row.item_name || '-',
          'Rincian Tambahan': summarizeServiceDetail(row) || '-',
          'Tanggal Wisata': dateLabel,
          'Jumlah Orang / Unit': unitLabel,
          'Nilai Transaksi (Rp)': totalAmount,
          'Komisi ParapatGo 10% (Rp)': commission,
          'Metode Pembayaran': row.payment_method || 'Belum dipilih',
          'Kode / VA Pembayaran': row.payment_code || '-',
          'Status Pembayaran': paymentMeta.label,
          'Status Pesanan': statusMeta.label,
          'Catatan Admin': row.admin_note || '-',
        }
      })

      const worksheet = XLSX.utils.json_to_sheet(rowsForSheet)
      worksheet['!cols'] = [
        { wch: 5 },
        { wch: 18 },
        { wch: 13 },
        { wch: 22 },
        { wch: 16 },
        { wch: 24 },
        { wch: 18 },
        { wch: 30 },
        { wch: 32 },
        { wch: 24 },
        { wch: 18 },
        { wch: 24 },
        { wch: 18 },
        { wch: 18 },
        { wch: 22 },
        { wch: 22 },
        { wch: 28 },
        { wch: 28 },
      ]

      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Rekap Pesanan')
      const todayStamp = new Date().toISOString().slice(0, 10)
      XLSX.writeFile(workbook, `rekap-pesanan-parapatgo-${todayStamp}.xlsx`)
    } catch (error) {
      setExportError(error?.message || 'Gagal mengekspor file Excel (.xlsx).')
    } finally {
      setExporting(false)
    }
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      {/* Header & Actions */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 pb-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-charcoalToba">
              <FileSpreadsheet className="h-5 w-5 text-tobaTeal" />
              <span>Tabel Rekap Pesanan PARAPATGO!</span>
            </h2>
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700"
              title="Tersambung ke Supabase Realtime"
            >
              <Radio className="h-3 w-3 animate-pulse text-emerald-600" />
              <span>Live</span>
            </span>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Tampilan spreadsheet seluruh pesanan (`booking_requests`) secara realtime. Sinkronisasi terakhir:{' '}
            <strong>{lastSyncedAt ? formatDateTimeID(lastSyncedAt) : 'Baru saja'}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-warmGray px-3 py-2 text-xs font-bold text-charcoalToba transition hover:border-tobaTeal hover:text-tobaTeal disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Muat Ulang</span>
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            disabled={exporting || filteredRecords.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-tobaTeal px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-lakeBlue disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{exporting ? 'Menyiapkan .xlsx...' : 'Export Excel (.xlsx)'}</span>
          </button>
        </div>
      </div>

      {/* Live Realtime Toast Notice */}
      {liveNotice && (
        <div
          className="mt-4 flex items-center gap-2 rounded-xl border border-tobaTeal/40 bg-teal-50 px-3.5 py-2.5 text-xs font-semibold text-lakeBlue"
          role="status"
        >
          <Radio className="h-4 w-4 shrink-0 text-tobaTeal animate-pulse" />
          <span>{liveNotice}</span>
        </div>
      )}

      {(feedback.message || exportError) && (
        <p
          className={`mt-4 rounded-xl border p-3 text-xs ${
            exportError || feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
          role={exportError || feedback.type === 'error' ? 'alert' : 'status'}
        >
          {exportError || feedback.message}
        </p>
      )}

      {/* KPI Summary Strip */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-warmGray/70 p-3.5">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-gray-600">
            <FileSpreadsheet className="h-3.5 w-3.5 text-charcoalToba" />
            <span>Total Pesanan</span>
          </p>
          <p className="mt-1 font-heading text-2xl font-extrabold text-charcoalToba">
            {summary.totalOrders}
          </p>
          <p className="mt-0.5 text-[11px] text-gray-500">
            {summary.paidCount} lunas · menampilkan {filteredRecords.length} baris
          </p>
        </div>

        <div className="rounded-xl border border-goldToba/60 bg-creamToba/55 p-3.5">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-deepMaroon">
            <Clock className="h-3.5 w-3.5 text-ulosRed" />
            <span>Menunggu / Belum Lunas</span>
          </p>
          <p className="mt-1 font-heading text-2xl font-extrabold text-deepMaroon">
            {summary.pendingOrUnpaidCount}
          </p>
          <p className="mt-0.5 text-[11px] text-deepMaroon/80">
            Perlu persetujuan atau pelunasan
          </p>
        </div>

        <div className="rounded-xl border border-tobaTeal/40 bg-teal-50/55 p-3.5">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-lakeBlue">
            <Wallet className="h-3.5 w-3.5 text-tobaTeal" />
            <span>Total Nilai Transaksi</span>
          </p>
          <p className="mt-1 font-heading text-xl font-extrabold text-charcoalToba sm:text-2xl">
            {formatRupiah(summary.totalTransactionValue)}
          </p>
          <p className="mt-0.5 text-[11px] text-gray-600">
            Akumulasi pesanan aktif (non-batal/tolak)
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-800">
            <BadgeCheck className="h-3.5 w-3.5 text-emerald-700" />
            <span>Total Komisi ParapatGo (10%)</span>
          </p>
          <p className="mt-1 font-heading text-xl font-extrabold text-emerald-900 sm:text-2xl">
            {formatRupiah(summary.totalCommission)}
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-800">
            10% nilai transaksi aktif (sesuai proposal PKM-K)
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari kode booking, nama pemesan, WA, email, atau layanan..."
            aria-label="Cari pesanan di tabel rekap"
            className="w-full rounded-xl border border-gray-200 bg-warmGray/50 py-2.5 pl-9 pr-3 text-xs text-charcoalToba placeholder:text-gray-400 focus:border-tobaTeal focus:bg-white"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter kategori layanan"
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-xs font-semibold text-charcoalToba"
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status pesanan"
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-xs font-semibold text-charcoalToba"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Spreadsheet Grid Table */}
      <div className="mt-4 overflow-hidden rounded-xl border border-gray-200">
        {loading ? (
          <div className="p-8 text-center text-sm text-gray-500">
            Memuat tabel rekap pesanan...
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">
            Tidak ada data pesanan yang cocok dengan filter pencarian.
          </div>
        ) : (
          <div className="max-h-[620px] overflow-x-auto overflow-y-auto">
            <table className="min-w-[1180px] w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 z-10 bg-charcoalToba text-creamToba shadow-xs">
                <tr>
                  <th className="border-b border-r border-white/15 px-3 py-3 font-bold whitespace-nowrap">
                    No &amp; Waktu Pesan
                  </th>
                  <th className="border-b border-r border-white/15 px-3 py-3 font-bold whitespace-nowrap">
                    Kode Pesanan
                  </th>
                  <th className="border-b border-r border-white/15 px-3 py-3 font-bold whitespace-nowrap">
                    Nama Pemesan &amp; Kontak
                  </th>
                  <th className="border-b border-r border-white/15 px-3 py-3 font-bold whitespace-nowrap">
                    Kategori Layanan
                  </th>
                  <th className="border-b border-r border-white/15 px-3 py-3 font-bold">
                    Detail Layanan / Paket yang Dipesan
                  </th>
                  <th className="border-b border-r border-white/15 px-3 py-3 font-bold whitespace-nowrap">
                    Tanggal Wisata &amp; Jumlah Orang/Unit
                  </th>
                  <th className="border-b border-r border-white/15 px-3 py-3 font-bold text-right whitespace-nowrap">
                    Nilai Transaksi &amp; Komisi (10%)
                  </th>
                  <th className="border-b border-r border-white/15 px-3 py-3 font-bold whitespace-nowrap">
                    Metode Pembayaran
                  </th>
                  <th className="border-b border-white/15 px-3 py-3 font-bold whitespace-nowrap">
                    Status Pesanan
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {filteredRecords.map((row, index) => {
                  const status = normalizeOrderStatus(row.status)
                  const paymentStatus = normalizePaymentStatus(row.payment_status, status)
                  const statusMeta = ORDER_STATUS_META[status] || ORDER_STATUS_META.pending_approval
                  const paymentMeta = PAYMENT_STATUS_META[paymentStatus] || PAYMENT_STATUS_META.unpaid
                  const bookingCode = formatBookingCode(row)
                  const totalAmount = getOrderTotal(row)
                  const eligible = isCommissionEligible(status)
                  const commission = calculateCommission(totalAmount, status)
                  const extraDetail = summarizeServiceDetail(row)
                  const { dateLabel, unitLabel } = summarizeScheduleAndUnits(row)
                  const waUrl = buildWhatsappUrl(
                    row.customer_phone,
                    `Halo ${row.customer_name}, kami dari Admin PARAPATGO! terkait pesanan ${bookingCode} (${row.item_name}).`
                  )

                  return (
                    <tr
                      key={row.id}
                      className={`align-top transition hover:bg-creamToba/35 ${
                        index % 2 === 1 ? 'bg-warmGray/35' : 'bg-white'
                      }`}
                    >
                      {/* 1. No & Waktu Pesan */}
                      <td className="border-r border-gray-200 px-3 py-3 whitespace-nowrap">
                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded bg-charcoalToba/10 px-1.5 font-mono text-[11px] font-bold text-charcoalToba">
                          {index + 1}
                        </span>
                        <p className="mt-1 text-[11px] text-gray-600">
                          {formatDateTimeID(row.created_at)}
                        </p>
                      </td>

                      {/* 2. Kode Pesanan */}
                      <td className="border-r border-gray-200 px-3 py-3 whitespace-nowrap">
                        <span className="inline-block rounded-md bg-charcoalToba px-2 py-0.5 font-mono text-[11px] font-bold text-goldToba">
                          {bookingCode}
                        </span>
                        <p className="mt-1 font-mono text-[10px] text-gray-400">ID #{row.id}</p>
                      </td>

                      {/* 3. Nama Pemesan & Kontak */}
                      <td className="border-r border-gray-200 px-3 py-3 min-w-[190px]">
                        <p className="font-bold text-charcoalToba break-words">
                          {row.customer_name || '-'}
                        </p>
                        {row.customer_phone && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            <MessageCircle className="h-3 w-3 shrink-0" />
                            <span>{row.customer_phone}</span>
                          </a>
                        )}
                        <p className="mt-1 text-[11px] text-gray-500 break-all">
                          {row.customer_email || '-'}
                        </p>
                      </td>

                      {/* 4. Kategori Layanan */}
                      <td className="border-r border-gray-200 px-3 py-3 whitespace-nowrap">
                        <span className="inline-flex rounded-full border border-tobaTeal/30 bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-tobaTeal">
                          {KIND_LABELS[row.kind] || row.kind}
                        </span>
                      </td>

                      {/* 5. Detail Layanan / Paket */}
                      <td className="border-r border-gray-200 px-3 py-3 min-w-[220px] max-w-[300px]">
                        <p className="font-bold text-charcoalToba leading-snug break-words">
                          {row.item_name}
                        </p>
                        {extraDetail && (
                          <p className="mt-1 text-[11px] text-gray-600 leading-snug break-words">
                            {extraDetail}
                          </p>
                        )}
                        {row.admin_note && (
                          <p className="mt-1 rounded bg-creamToba/80 px-2 py-0.5 text-[11px] text-deepMaroon break-words">
                            Admin: {row.admin_note}
                          </p>
                        )}
                      </td>

                      {/* 6. Tanggal Wisata & Jumlah Orang/Unit */}
                      <td className="border-r border-gray-200 px-3 py-3 whitespace-nowrap">
                        <p className="font-semibold text-charcoalToba">{dateLabel}</p>
                        <p className="mt-1 text-[11px] text-gray-600">{unitLabel}</p>
                      </td>

                      {/* 7. Nilai Transaksi & Komisi ParapatGo */}
                      <td className="border-r border-gray-200 px-3 py-3 text-right whitespace-nowrap tabular-nums">
                        <p className="font-heading text-sm font-extrabold text-ulosRed">
                          {formatRupiah(totalAmount)}
                        </p>
                        {row.final_total !== null &&
                          row.final_total !== undefined &&
                          Number(row.final_total) !== Number(row.estimate_total) && (
                            <p className="text-[10px] text-gray-400">
                              Awal: {formatRupiah(row.estimate_total)}
                            </p>
                          )}
                        <p
                          className={`mt-1 text-[11px] font-semibold ${
                            eligible ? 'text-emerald-700' : 'text-gray-400'
                          }`}
                        >
                          Komisi (10%): {formatRupiah(commission)}
                        </p>
                      </td>

                      {/* 8. Metode Pembayaran */}
                      <td className="border-r border-gray-200 px-3 py-3 min-w-[165px]">
                        {row.payment_method ? (
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="font-bold text-charcoalToba">
                                {row.payment_method}
                              </span>
                              {row.payment_channel && (
                                <span className="rounded bg-warmGray px-1.5 py-0.5 text-[10px] uppercase text-gray-600">
                                  {row.payment_channel}
                                </span>
                              )}
                            </div>
                            {row.payment_code && (
                              <p className="font-mono text-[10px] text-gray-600 break-all">
                                {formatPaymentCodeDisplay(row.payment_code)}
                              </p>
                            )}
                            <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${paymentMeta.badgeClass}`}>
                              {paymentMeta.label}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-gray-400">Belum dipilih</span>
                        )}
                      </td>

                      {/* 9. Status Pesanan + Direct Select */}
                      <td className="px-3 py-3 min-w-[185px]">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${statusMeta.badgeClass}`}>
                          {statusMeta.shortLabel}
                        </span>
                        <select
                          value={status}
                          disabled={submitting}
                          onChange={(e) => onDirectStatusChange(row.id, e.target.value)}
                          aria-label={`Ubah status pesanan ${bookingCode}`}
                          className="mt-1.5 block w-full rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-charcoalToba focus:border-tobaTeal disabled:opacity-60"
                        >
                          {DIRECT_STATUS_CHOICES.map((choice) => (
                            <option key={choice.value} value={choice.value}>
                              {choice.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
