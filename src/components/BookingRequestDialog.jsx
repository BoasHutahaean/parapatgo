import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { api } from '../lib/api'

function localDate(offset = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`
}

const formatRupiah = (amount) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0))

export default function BookingRequestDialog({ item, kind, onClose }) {
  const [startDate, setStartDate] = useState(localDate())
  const [endDate, setEndDate] = useState(localDate(1))
  const [startTime, setStartTime] = useState('12:00')
  const [guestCount, setGuestCount] = useState('2')
  const [roomCount, setRoomCount] = useState('1')
  const [notes, setNotes] = useState('')
  const [selectedMenuItems, setSelectedMenuItems] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const nightlyRate = Number(item.price_per_night ?? item.price_min ?? 0)
  const nights = Math.max(1, Math.round((new Date(`${endDate}T00:00:00`) - new Date(`${startDate}T00:00:00`)) / 86400000))
  const estimate = kind === 'hotel'
    ? nightlyRate * nights * Number(roomCount || 1)
    : kind === 'culinary'
      ? Number(item.price_estimate || 0) * Number(guestCount || 1)
      : kind === 'package'
        ? Number(item.price_per_person || 0) * Number(guestCount || 1)
        : Number(item.price_per_trip ?? item.price ?? 0)

  async function submit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await api.bookings.create({
        kind,
        item_id: item.id,
        start_date: startDate,
        end_date: kind === 'hotel' ? endDate : '',
        start_time: kind === 'culinary' ? startTime : '',
        guest_count: Number(guestCount),
        room_count: Number(roomCount),
        notes: notes.trim(),
        menu_items: selectedMenuItems,
      })
      setSuccess(true)
    } catch (requestError) {
      setError(requestError)
    } finally {
      setSubmitting(false)
    }
  }

  const serviceName = item.name || item.title
  const title = kind === 'hotel'
    ? 'Ajukan permintaan kamar'
    : kind === 'culinary'
      ? 'Ajukan reservasi'
      : 'Ajukan permintaan paket'

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-dialog-title"
        className="my-auto flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
      >
        <div className="shrink-0 flex items-start justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
          <div>
            <h2 id="booking-dialog-title" className="font-heading text-xl font-extrabold text-charcoalToba">
              {success ? 'Permintaan tercatat' : title}
            </h2>
            <p className="mt-1 text-sm text-gray-600">{serviceName}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-gray-600 hover:bg-gray-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">

        {success ? (
          <div>
            <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              Permintaan disimpan dan menunggu persetujuan admin. Setelah disetujui, portal pembayaran otomatis aktif di halaman Pesanan Saya.
            </p>
            <Link to="/pesanan" onClick={onClose} className="mt-4 inline-flex rounded-lg bg-ulosRed px-4 py-2.5 text-sm font-semibold text-white">
              Lihat status permintaan
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
                <p>{error.message}</p>
                {error.status === 401 && (
                  <Link to="/login" onClick={onClose} className="mt-2 inline-block font-semibold underline">
                    Masuk untuk melanjutkan
                  </Link>
                )}
              </div>
            )}
            <div className={`grid gap-3 ${kind === 'hotel' ? 'grid-cols-2' : 'grid-cols-1'}`}>
              <label className="text-xs font-semibold text-charcoalToba">
                {kind === 'hotel' ? 'Check-in' : 'Tanggal'}
                <input
                  type="date"
                  required
                  min={localDate()}
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                />
              </label>
              {kind === 'hotel' && (
                <label className="text-xs font-semibold text-charcoalToba">
                  Check-out
                  <input
                    type="date"
                    required
                    min={startDate || localDate(1)}
                    value={endDate}
                    onChange={(event) => setEndDate(event.target.value)}
                    className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  />
                </label>
              )}
            </div>
            {kind === 'culinary' && (
              <label className="block text-xs font-semibold text-charcoalToba">
                Jam reservasi
                <input
                  type="time"
                  required
                  value={startTime}
                  onChange={(event) => setStartTime(event.target.value)}
                  className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                />
              </label>
            )}
            {kind === 'culinary' && Array.isArray(item.menu_items) && item.menu_items.length > 0 && (
              <fieldset className="rounded-lg border border-gray-200 p-3">
                <legend className="px-1 text-xs font-semibold text-charcoalToba">Menu prapesan (opsional)</legend>
                <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {item.menu_items.map((menuItem) => (
                    <label key={menuItem} className="flex items-center gap-2 text-xs text-gray-700">
                      <input
                        type="checkbox"
                        checked={selectedMenuItems.includes(menuItem)}
                        onChange={(event) => {
                          setSelectedMenuItems((current) => event.target.checked
                            ? [...current, menuItem]
                            : current.filter((entry) => entry !== menuItem))
                        }}
                      />
                      {menuItem}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs font-semibold text-charcoalToba">
                Jumlah orang
                <input
                  type="number"
                  min="1"
                  max={kind === 'boat' && item.capacity ? item.capacity : 100}
                  required
                  value={guestCount}
                  onChange={(event) => setGuestCount(event.target.value)}
                  className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                />
              </label>
              {kind === 'hotel' && (
                <label className="text-xs font-semibold text-charcoalToba">
                  Jumlah kamar
                  <input
                    type="number"
                    min="1"
                    max="20"
                    required
                    value={roomCount}
                    onChange={(event) => setRoomCount(event.target.value)}
                    className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  />
                </label>
              )}
            </div>
            <label className="block text-xs font-semibold text-charcoalToba">
              Catatan atau kebutuhan
              <textarea
                value={notes}
                maxLength={2000}
                onChange={(event) => setNotes(event.target.value)}
                rows="3"
                className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
              />
            </label>
            <div className="rounded-lg bg-warmGray p-4">
              <p className="text-xs text-gray-600">Estimasi harga</p>
              <p className="mt-1 font-heading text-lg font-extrabold text-ulosRed">{formatRupiah(estimate)}</p>
              <p className="mt-1 text-[11px] text-gray-500">Harga dan ketersediaan dikonfirmasi admin. Pembayaran dibuka otomatis setelah disetujui.</p>
            </div>
            <button type="submit" disabled={submitting} className="w-full rounded-lg bg-ulosRed px-4 py-3 text-sm font-semibold text-white hover:bg-deepMaroon disabled:opacity-60">
              {submitting ? 'Mengirim permintaan...' : 'Kirim permintaan'}
            </button>
          </form>
        )}
        </div>
      </section>
    </div>,
    document.body
  )
}
