import { useEffect, useMemo, useState } from 'react'
import { MapPin, Search, Utensils } from 'lucide-react'
import { api } from '../lib/api'
import { getProductImage, RESTAURANTS as FALLBACK_CULINARIES } from '../data/catalogData'
import BookingRequestDialog from '../components/BookingRequestDialog'
import ProductDetailModal from '../components/ProductDetailModal'

const FILTERS = ['Semua', 'Batak', 'Halal', 'Kopi', 'Seafood', 'Asia']

const formatRupiah = (amount) => {
  if (amount === null || amount === undefined || String(amount).trim() === '') {
    return 'Perlu konfirmasi'
  }
  const value = Number(amount)
  if (!Number.isFinite(value)) return 'Perlu konfirmasi'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function Culinaries() {
  const [culinaries, setCulinaries] = useState(FALLBACK_CULINARIES)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState('Semua')
  const [bookingItem, setBookingItem] = useState(null)
  const [detailItem, setDetailItem] = useState(null)

  useEffect(() => {
    async function fetchCulinaries() {
      try {
        const result = await api.catalog.list('culinaries')
        if (result && result.length > 0) {
          setCulinaries(result)
        }
      } catch (error) {
        console.warn('Menggunakan data kuliner lokal:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchCulinaries()
  }, [])

  const filtered = useMemo(() => {
    return culinaries.filter((item) => {
      const name = item.name || item.spot_name || ''
      const tags = Array.isArray(item.tags) ? item.tags.join(' ') : ''
      const catLabel = item.categoryLabel || item.specialty || ''
      const address = item.address || item.location || ''

      const searchableText = `${name} ${tags} ${catLabel} ${address}`.toLowerCase()
      const query = searchTerm.trim().toLowerCase()
      const matchesSearch = searchableText.includes(query)

      const matchesFilter =
        activeFilter === 'Semua' ||
        (activeFilter === 'Halal'
          ? item.is_halal || tags.toLowerCase().includes('halal')
          : searchableText.includes(activeFilter.toLowerCase()))

      return matchesFilter && matchesSearch
    })
  }, [culinaries, activeFilter, searchTerm])

  return (
    <div>
      <div className="bg-deepMaroon text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-[11px] font-bold tracking-widest uppercase text-goldToba">
            KULINER LOKAL
          </span>
          <h1 className="font-heading text-3xl font-extrabold mt-1">
            Direktori Kuliner & UMKM Parapat
          </h1>
          <p className="text-sm text-creamToba/90 mt-1">
            Klik kartu untuk rincian tempat makan, jam operasional & reservasi meja.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="culinary-search" className="mb-1 block text-xs font-semibold text-charcoalToba">
              Cari kuliner
            </label>
            <Search aria-hidden="true" className="w-4 h-4 text-gray-400 absolute left-3 top-9" />
            <input
              id="culinary-search"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari rumah makan, menu, atau lokasi..."
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm hover:border-gray-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ulosRed"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-charcoalToba">Kategori</span>
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  aria-pressed={activeFilter === filter}
                  className={`min-h-10 cursor-pointer rounded-full border px-3.5 text-xs font-bold transition ${
                    activeFilter === filter
                      ? 'border-deepMaroon bg-ulosRed text-white'
                      : 'border-transparent bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
            Data kuliner tidak ditemukan.
          </div>
        ) : (
          <>
            <p className="mb-4 text-xs text-gray-600" aria-live="polite">
              Menampilkan {filtered.length} tempat kuliner
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setDetailItem(item)}
                  className="cursor-pointer bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative h-48 w-full overflow-hidden">
                      <img
                        src={getProductImage(item, 'culinary')}
                        alt={item.name || item.spot_name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-deepMaroon/90 px-2.5 py-1 text-[10px] font-semibold text-white">
                        {item.categoryLabel || item.specialty || 'Kuliner'}
                      </span>
                    </div>

                    <div className="p-4">
                      <h3 className="font-bold text-base text-charcoalToba group-hover:text-ulosRed transition">
                        {item.name || item.spot_name}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1 flex items-start gap-1">
                        <MapPin className="w-3.5 h-3.5 text-ulosRed shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{item.address || item.location}</span>
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 p-4 bg-warmGray/40">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="text-gray-600">Kisaran harga</span>
                      <span className="font-heading font-bold text-ulosRed">
                        {item.priceRange || formatRupiah(item.price_estimate)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setDetailItem(item)
                      }}
                      className="w-full rounded-lg bg-ulosRed px-3 py-2 text-xs font-bold text-white transition hover:bg-deepMaroon"
                    >
                      Lihat Deskripsi & Reservasi
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Product Detail Modal */}
      {detailItem && (
        <ProductDetailModal
          item={detailItem}
          kind="culinary"
          onClose={() => setDetailItem(null)}
          onOpenBooking={(culinaryToBook) => {
            setBookingItem(culinaryToBook)
          }}
        />
      )}

      {/* Booking Dialog */}
      {bookingItem && (
        <BookingRequestDialog
          item={bookingItem}
          kind="culinary"
          onClose={() => setBookingItem(null)}
        />
      )}
    </div>
  )
}
