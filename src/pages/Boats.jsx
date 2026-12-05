import { useEffect, useState } from 'react'
import { Anchor, CalendarDays, Clock3, LifeBuoy, MapPin, Users, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

function getToday() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`
}

const formatRupiah = (amount) => {
  if (amount === null || amount === undefined || String(amount).trim() === '') {
    return 'Belum dicantumkan'
  }
  const value = Number(amount)
  if (!Number.isFinite(value)) return 'Belum dicantumkan'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function Boats() {
  const navigate = useNavigate()
  const [boats, setBoats] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [bookingBoat, setBookingBoat] = useState(null)
  const [bookingDate, setBookingDate] = useState(getToday)
  const [bookingPassengers, setBookingPassengers] = useState('2')

  useEffect(() => {
    async function fetchBoats() {
      try {
        const { data, error } = await supabase
          .from('boats')
          .select('*')
          .order('id', { ascending: true })
        if (error) throw error
        setBoats(data || [])
      } catch (error) {
        setLoadError(
          error instanceof Error
            ? `Daftar kapal gagal dimuat: ${error.message}`
            : 'Daftar kapal gagal dimuat. Silakan coba lagi.'
        )
      } finally {
        setLoading(false)
      }
    }
    fetchBoats()
  }, [])

  useEffect(() => {
    if (!bookingBoat) return undefined
    function handleEscape(event) {
      if (event.key === 'Escape') setBookingBoat(null)
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [bookingBoat])

  function openBooking(boat) {
    const capacity = Number(boat.capacity) || 1
    setBookingDate(getToday())
    setBookingPassengers(String(Math.min(2, capacity)))
    setBookingBoat(boat)
  }

  function continueToItinerary(event) {
    event.preventDefault()
    if (!bookingBoat) return
    navigate('/itinerary', {
      state: {
        boatBooking: {
          boatId: String(bookingBoat.id),
          date: bookingDate,
          passengers: Number(bookingPassengers),
        },
      },
    })
    setBookingBoat(null)
  }

  return (
    <div>
      {/* Header */}
      <div className="bg-lakeBlue text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-[11px] font-bold tracking-widest uppercase text-creamToba">
            SEWA KAPAL
          </span>
          <h1 className="font-heading text-3xl font-extrabold mt-1">
            Kapal Wisata & Charter Danau Toba
          </h1>
          <p className="text-sm text-teal-100 mt-1">
            Pilih kapal dari data yang tersedia, lalu lanjutkan rencana perjalanan untuk konfirmasi.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-creamToba border border-goldToba/50 rounded-lg px-4 py-3 text-sm text-deepMaroon mb-6 flex items-start gap-2">
          <LifeBuoy aria-hidden="true" className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Tarif yang tercantum merupakan estimasi per trip. Harga akhir dan ketersediaan perlu dikonfirmasi sebelum pemesanan.
          </span>
        </div>

        {loading ? (
          <p className="text-sm text-gray-500">Memuat daftar kapal...</p>
        ) : loadError ? (
          <div className="bg-white rounded-xl border border-red-200 p-6 text-sm text-red-700" role="alert">
            {loadError}
          </div>
        ) : boats.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
            Belum ada kapal. Data akan tampil setelah ditambahkan oleh admin.
          </div>
        ) : (
          <div className="space-y-5">
            {boats.map((boat) => (
              <article
                key={boat.id}
                className="bg-white border border-gray-200 rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-[17rem_minmax(0,1fr)_13rem]"
              >
                {boat.image_url ? (
                  <img
                    src={boat.image_url}
                    alt={boat.name || ''}
                    width="640"
                    height="480"
                    className="w-full h-56 md:h-full min-h-56 object-cover"
                  />
                ) : (
                  <div className="w-full h-56 md:h-full min-h-56 bg-gray-100" aria-hidden="true" />
                )}
                <div className="p-5">
                  <p className="text-xs font-semibold text-lakeBlue">
                    {boat.boat_type || 'Kapal wisata'}
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-charcoalToba">
                    {boat.name}
                  </h2>
                  {(boat.departure_port || boat.duration_label || boat.capacity) && (
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-600">
                      {boat.departure_port && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin aria-hidden="true" className="h-4 w-4 text-lakeBlue" />
                          {boat.departure_port}
                        </span>
                      )}
                      {boat.duration_label && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 aria-hidden="true" className="h-4 w-4 text-lakeBlue" />
                          {boat.duration_label}
                        </span>
                      )}
                      {boat.capacity && (
                        <span className="inline-flex items-center gap-1.5">
                          <Users aria-hidden="true" className="h-4 w-4 text-ulosRed" />
                          Maksimal {boat.capacity} orang
                        </span>
                      )}
                    </div>
                  )}
                  {boat.description && (
                    <p className="mt-3 text-sm leading-6 text-gray-600">{boat.description}</p>
                  )}
                  {Array.isArray(boat.facilities) && boat.facilities.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {boat.facilities.map((facility) => (
                        <span key={facility} className="rounded bg-warmGray px-2.5 py-1 text-xs text-gray-700">
                          {facility}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="border-t md:border-t-0 md:border-l border-gray-200 bg-warmGray/70 p-5 flex flex-col justify-center">
                  <div className="text-sm text-gray-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Anchor aria-hidden="true" className="h-4 w-4 text-tobaTeal" />
                      Estimasi / trip
                    </span>
                  </div>
                  <p className="mt-1 font-heading text-lg font-extrabold text-ulosRed">
                    {formatRupiah(boat.price_per_trip)}
                  </p>
                  <button
                    type="button"
                    onClick={() => openBooking(boat)}
                    className="mt-4 min-h-11 cursor-pointer rounded-lg bg-ulosRed px-4 py-2.5 text-sm font-semibold text-white hover:bg-deepMaroon active:bg-deepMaroon"
                  >
                    Pesan Kapal
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {bookingBoat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="boat-booking-title"
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 id="boat-booking-title" className="text-xl font-bold text-charcoalToba">
                  {bookingBoat.name}
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  {bookingBoat.departure_port || bookingBoat.boat_type || 'Kapal wisata'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingBoat(null)}
                aria-label="Tutup form pemesanan kapal"
                className="grid min-h-11 min-w-11 cursor-pointer place-items-center rounded-md text-gray-600 hover:bg-gray-100 active:bg-gray-200"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={continueToItinerary} className="space-y-4">
              <div>
                <label htmlFor="boat-booking-date" className="mb-1 block text-sm font-semibold text-charcoalToba">
                  Tanggal
                </label>
                <div className="relative">
                  <CalendarDays aria-hidden="true" className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <input
                    id="boat-booking-date"
                    type="date"
                    min={getToday()}
                    value={bookingDate}
                    onChange={(event) => setBookingDate(event.target.value)}
                    required
                    className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm hover:border-gray-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-tobaTeal"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="boat-booking-passengers" className="mb-1 block text-sm font-semibold text-charcoalToba">
                  Jumlah penumpang
                </label>
                <input
                  id="boat-booking-passengers"
                  type="number"
                  min="1"
                  max={Number(bookingBoat.capacity) > 0 ? bookingBoat.capacity : undefined}
                  value={bookingPassengers}
                  onChange={(event) => setBookingPassengers(event.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm hover:border-gray-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-tobaTeal"
                />
              </div>
              <div className="rounded-lg bg-warmGray p-4">
                <p className="text-xs font-semibold text-gray-600">Estimasi per trip</p>
                <p className="mt-1 font-heading text-lg font-extrabold text-ulosRed">
                  {formatRupiah(bookingBoat.price_per_trip)}
                </p>
              </div>
              <button
                type="submit"
                className="w-full min-h-11 cursor-pointer rounded-lg bg-ulosRed px-4 py-2.5 text-sm font-semibold text-white hover:bg-deepMaroon active:bg-deepMaroon"
              >
                Lanjutkan ke Itinerary
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}