import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import { getProductImage, HOTELS as FALLBACK_HOTELS } from '../data/catalogData'
import BookingRequestDialog from '../components/BookingRequestDialog'
import ProductDetailModal from '../components/ProductDetailModal'

const FACILITY_OPTIONS = ['Kolam renang', 'Restoran', 'Wi-Fi', 'Parkir', 'Lake view']

const formatRupiah = (amount) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0))

const formatSearchDate = (value) => {
  if (!value) return ''
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? ''
    : new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

export default function Hotels() {
  const [searchParams] = useSearchParams()
  const [hotels, setHotels] = useState(FALLBACK_HOTELS)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [bookingHotel, setBookingHotel] = useState(null)
  const [detailHotel, setDetailHotel] = useState(null)

  const initialQuery = searchParams.get('q') || ''
  const checkIn = formatSearchDate(searchParams.get('checkin'))
  const checkOut = formatSearchDate(searchParams.get('checkout'))
  const guests = Math.max(1, Number(searchParams.get('guests')) || 1)
  const rooms = Math.max(1, Number(searchParams.get('rooms')) || 1)
  const hasStayDetails = ['checkin', 'checkout', 'guests', 'rooms'].some((key) =>
    searchParams.has(key)
  )
  const [searchTerm, setSearchTerm] = useState(
    initialQuery.toLowerCase().includes('parapat, danau toba') ? '' : initialQuery
  )
  const [selectedArea, setSelectedArea] = useState('all')
  const [maxPrice, setMaxPrice] = useState(99999999)
  const [selectedFacilities, setSelectedFacilities] = useState([])
  const [sortBy, setSortBy] = useState('default')

  useEffect(() => {
    async function fetchHotels() {
      setLoading(true)
      try {
        const result = await api.catalog.list('hotels')
        if (result && result.length > 0) {
          setHotels(result)
        }
      } catch (error) {
        console.warn('Menggunakan data hotel lokal:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchHotels()
  }, [])

  function toggleFacility(fac) {
    setSelectedFacilities((prev) =>
      prev.includes(fac) ? prev.filter((item) => item !== fac) : [...prev, fac]
    )
  }

  function resetFilters() {
    setSearchTerm('')
    setSelectedArea('all')
    setMaxPrice(99999999)
    setSelectedFacilities([])
    setSortBy('default')
  }

  const filteredHotels = useMemo(() => {
    return hotels
      .filter((hotel) => {
        const name = hotel.name || ''
        const area = hotel.area || hotel.area_tag || ''
        const address = hotel.address || hotel.location_label || ''

        const matchesSearch =
          name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          area.toLowerCase().includes(searchTerm.toLowerCase()) ||
          address.toLowerCase().includes(searchTerm.toLowerCase())

        const matchesArea = selectedArea === 'all' || area.toLowerCase().includes(selectedArea.toLowerCase())
        const price = Number(hotel.priceMin ?? hotel.price_per_night ?? hotel.price_min ?? 0)
        const matchesPrice = price <= Number(maxPrice)
        const hotelFacilities = hotel.facilities || []
        const matchesFacilities = selectedFacilities.every((fac) =>
          hotelFacilities.some((hf) => hf.toLowerCase().includes(fac.toLowerCase()))
        )

        return matchesSearch && matchesArea && matchesPrice && matchesFacilities
      })
      .sort((a, b) => {
        const priceA = Number(a.priceMin ?? a.price_per_night ?? a.price_min ?? 0)
        const priceB = Number(b.priceMin ?? b.price_per_night ?? b.price_min ?? 0)
        if (sortBy === 'price-asc') return priceA - priceB
        if (sortBy === 'price-desc') return priceB - priceA
        return a.id - b.id
      })
  }, [hotels, searchTerm, selectedArea, maxPrice, selectedFacilities, sortBy])

  return (
    <div>
      {/* Header */}
      <div className="bg-charcoalToba text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-[11px] font-bold tracking-widest uppercase text-goldToba">
            HOTEL & PENGINAPAN
          </span>
          <h1 className="font-heading text-3xl font-extrabold mt-1">
            Hotel di Parapat & Danau Toba
          </h1>
          <p className="text-sm text-gray-300 mt-1">
            Properti pilihan dengan harga referensi transparan. Klik kartu hotel untuk deskripsi lengkap & tipe kamar.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {hasStayDetails && (
          <div className="lg:col-span-12 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700">
            <span className="font-semibold text-charcoalToba">Detail pencarian:</span>{' '}
            {[checkIn && `Check-in ${checkIn}`, checkOut && `check-out ${checkOut}`, `${guests} tamu`, `${rooms} kamar`]
              .filter(Boolean)
              .join(' · ')}
            <span className="ml-1 text-xs text-gray-500">
              Ketersediaan dikonfirmasi langsung oleh mitra.
            </span>
          </div>
        )}

        {/* Sidebar Filter */}
        <aside className="lg:col-span-3 bg-white p-5 rounded-xl border border-gray-200 h-fit space-y-5">
          <div>
            <label className="block text-xs font-bold text-charcoalToba mb-1.5">
              Cari nama / lokasi
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="cth. Niagara, Tiga Raja"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ulosRed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoalToba mb-1.5">Area</label>
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="all">Semua area</option>
              <option value="Parapat">Parapat</option>
              <option value="Tiga Raja">Tiga Raja</option>
              <option value="Sibaganding">Sibaganding</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoalToba mb-1.5">
              Harga maksimum (mulai dari)
            </label>
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value={99999999}>Semua harga</option>
              <option value={350000}>Di bawah Rp350.000</option>
              <option value={600000}>Di bawah Rp600.000</option>
              <option value={1000000}>Di bawah Rp1.000.000</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoalToba mb-2">Fasilitas</label>
            <div className="flex flex-wrap gap-1.5">
              {FACILITY_OPTIONS.map((fac) => {
                const active = selectedFacilities.includes(fac)
                return (
                  <button
                    key={fac}
                    type="button"
                    onClick={() => toggleFacility(fac)}
                    className={`px-2.5 py-1 rounded-full border text-xs transition ${
                      active
                        ? 'bg-ulosRed text-white border-ulosRed font-semibold'
                        : 'border-gray-200 text-gray-600 hover:border-ulosRed'
                    }`}
                  >
                    {fac}
                  </button>
                )
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="w-full py-2 border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50"
          >
            Reset Filter
          </button>
        </aside>

        {/* Results */}
        <div className="lg:col-span-9">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <span className="text-sm font-semibold text-gray-700">
              {filteredHotels.length} hotel ditemukan
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-xs font-semibold bg-white"
            >
              <option value="default">Rekomendasi</option>
              <option value="price-asc">Harga Terendah</option>
              <option value="price-desc">Harga Tertinggi</option>
            </select>
          </div>

          <div className="bg-creamToba border border-goldToba/50 rounded-lg px-4 py-2.5 text-xs text-deepMaroon mb-5">
            Harga bersifat <strong>indikatif (referensi)</strong>, bukan tarif pasti atau ketersediaan langsung. Klik kartu untuk rincian & ketersediaan.
          </div>

          {filteredHotels.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
              Tidak ada hotel yang sesuai dengan filter saat ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {filteredHotels.map((hotel, index) => (
                <div
                  key={hotel.id}
                  onClick={() => setDetailHotel(hotel)}
                  className="cursor-pointer bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative">
                      <img
                        src={getProductImage(hotel, 'hotel')}
                        alt={hotel.name}
                        width="640"
                        height="400"
                        loading={index === 0 ? 'eager' : 'lazy'}
                        className="w-full h-44 object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-charcoalToba/90 px-2.5 py-1 text-[10px] font-semibold text-white">
                        {hotel.area || hotel.area_tag || 'Parapat'}
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-base text-charcoalToba group-hover:text-ulosRed transition">
                        {hotel.name}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                        {hotel.address || hotel.location_label || hotel.area}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 border-t border-gray-100 bg-warmGray/40">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-gray-600">
                        Mulai dari (estimasi)
                      </span>
                      <span className="font-heading font-bold text-base text-ulosRed">
                        {formatRupiah(hotel.priceMin ?? hotel.price_per_night ?? hotel.price_min)}
                        <span className="ml-1 text-[11px] font-normal text-gray-500">
                          /malam
                        </span>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setDetailHotel(hotel)
                      }}
                      className="mt-3 w-full rounded-lg bg-ulosRed px-3 py-2 text-xs font-bold text-white transition hover:bg-deepMaroon"
                    >
                      Lihat Deskripsi & Tipe Kamar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Product Detail Modal */}
      {detailHotel && (
        <ProductDetailModal
          item={detailHotel}
          kind="hotel"
          onClose={() => setDetailHotel(null)}
          onOpenBooking={(hotelToBook) => {
            setBookingHotel(hotelToBook)
          }}
        />
      )}

      {/* Booking Dialog */}
      {bookingHotel && (
        <BookingRequestDialog
          item={bookingHotel}
          kind="hotel"
          onClose={() => setBookingHotel(null)}
        />
      )}
    </div>
  )
}
