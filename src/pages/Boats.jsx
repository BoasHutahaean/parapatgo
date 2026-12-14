import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Anchor, CalendarDays, Clock3, LifeBuoy, MapPin, Users, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { getProductImage, BOATS as FALLBACK_BOATS } from '../data/catalogData'
import ProductDetailModal from '../components/ProductDetailModal'

function getToday() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`
}

const formatRupiah = (amount) => {
  if (amount === null || amount === undefined || String(amount).trim() === '') {
    return 'Hubungi operator'
  }
  const value = Number(amount)
  if (!Number.isFinite(value)) return 'Hubungi operator'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function Boats() {
  const navigate = useNavigate()
  const [boats, setBoats] = useState(FALLBACK_BOATS)
  const [loading, setLoading] = useState(true)
  const [bookingBoat, setBookingBoat] = useState(null)
  const [detailBoat, setDetailBoat] = useState(null)
  const [bookingDate, setBookingDate] = useState(getToday)
  const [bookingPassengers, setBookingPassengers] = useState('2')

  useEffect(() => {
    async function fetchBoats() {
      try {
        const result = await api.catalog.list('boats')
        if (result && result.length > 0) {
          setBoats(result)
        }
      } catch (error) {
        console.warn('Menggunakan data kapal lokal:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchBoats()
  }, [])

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
            Klik kartu kapal untuk rincian rute, fasilitas, operator & pemesanan.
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

        {boats.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
            Belum ada kapal untuk ditampilkan.
          </div>
        ) : (
          <div className="space-y-5">
            {boats.map((boat) => (
              <article
                key={boat.id}
                onClick={() => setDetailBoat(boat)}
                className="cursor-pointer bg-white border border-gray-200 rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-[17rem_minmax(0,1fr)_13rem] hover:shadow-md transition group"
              >
                <div className="relative h-56 md:h-full min-h-56 overflow-hidden">
                  <img
                    src={getProductImage(boat, 'boat')}
                    alt={boat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>

                <div className="p-5">
                  <p className="text-xs font-semibold text-lakeBlue">
                    {boat.route || boat.boat_type || 'Kapal Wisata Danau'}
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-charcoalToba group-hover:text-ulosRed transition">
                    {boat.name}
                  </h2>

                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-600">
                    {(boat.departure_port || boat.operator) && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin aria-hidden="true" className="h-4 w-4 text-lakeBlue" />
                        {boat.departure_port || boat.operator}
                      </span>
                    )}
                    {(boat.hours || boat.duration_label) && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3 aria-hidden="true" className="h-4 w-4 text-lakeBlue" />
                        {boat.hours || boat.duration_label}
                      </span>
                    )}
                    {boat.capacity && (
                      <span className="inline-flex items-center gap-1.5">
                        <Users aria-hidden="true" className="h-4 w-4 text-ulosRed" />
                        {boat.capacity}
                      </span>
                    )}
                  </div>

                  {(boat.desc || boat.description) && (
                    <p className="mt-3 text-sm leading-6 text-gray-600 line-clamp-2">
                      {boat.desc || boat.description}
                    </p>
                  )}
                </div>

                <div className="border-t md:border-t-0 md:border-l border-gray-200 bg-warmGray/70 p-5 flex flex-col justify-center">
                  <div className="text-sm text-gray-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Anchor aria-hidden="true" className="h-4 w-4 text-tobaTeal" />
                      Estimasi tarif
                    </span>
                  </div>
                  <p className="mt-1 font-heading text-lg font-extrabold text-ulosRed">
                    {formatRupiah(boat.price ?? boat.price_per_trip)}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setDetailBoat(boat)
                    }}
                    className="mt-4 min-h-10 cursor-pointer rounded-lg bg-ulosRed px-4 py-2.5 text-xs font-semibold text-white hover:bg-deepMaroon transition"
                  >
                    Lihat Rincian &amp; Pesan
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detailBoat && (
        <ProductDetailModal
          item={detailBoat}
          kind="boat"
          onClose={() => setDetailBoat(null)}
          onOpenBooking={(boatToBook) => {
            openBooking(boatToBook)
          }}
        />
      )}

      {/* Booking Form Modal */}
      {bookingBoat && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 sm:p-6"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setBookingBoat(null)
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="boat-booking-title"
            className="my-auto flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
          >
            <div className="shrink-0 flex items-start justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
              <div>
                <h2 id="boat-booking-title" className="text-xl font-bold text-charcoalToba">
                  {bookingBoat.name}
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  {bookingBoat.departure_port || bookingBoat.route || 'Kapal wisata'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingBoat(null)}
                aria-label="Tutup form pemesanan kapal"
                className="grid min-h-10 min-w-10 shrink-0 cursor-pointer place-items-center rounded-md text-gray-600 hover:bg-gray-100"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={continueToItinerary} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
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
                  {formatRupiah(bookingBoat.price ?? bookingBoat.price_per_trip)}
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
        </div>,
        document.body
      )}
    </div>
  )
}
