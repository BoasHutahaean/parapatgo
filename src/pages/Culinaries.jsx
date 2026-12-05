import { useEffect, useMemo, useState } from 'react'
import { Search, Utensils } from 'lucide-react'
import { api } from '../lib/api'
import BookingRequestDialog from '../components/BookingRequestDialog'

const FILTERS = ['Semua', 'Batak', 'Halal', 'Kopi', 'Seafood', 'Asia']
const FILTER_TERMS = {
  Batak: ['batak', 'toba', 'arsik', 'saksang', 'naniura', 'dali ni horbo', 'lapet', 'mi gomak', 'ombus-ombus'],
  Kopi: ['kopi', 'coffee', 'cafe', 'café'],
  Seafood: ['seafood', 'ikan', 'udang', 'cumi', 'kepiting', 'kerang'],
  Asia: ['asia', 'indonesia', 'tionghoa', 'cina', 'chinese', 'jepang', 'japan', 'korea', 'thai', 'vietnam'],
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

export default function Culinaries() {
  const [culinaries, setCulinaries] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState('Semua')
  const [bookingItem, setBookingItem] = useState(null)

  useEffect(() => {
    async function fetchCulinaries() {
      try {
        setCulinaries(await api.catalog.list('culinaries'))
      } catch (error) {
        setLoadError(
          error instanceof Error
            ? `Data kuliner gagal dimuat: ${error.message}`
            : 'Data kuliner gagal dimuat. Silakan coba lagi.'
        )
      } finally {
        setLoading(false)
      }
    }
    fetchCulinaries()
  }, [])

  const filtered = useMemo(() => {
    return culinaries.filter((item) => {
      const searchableText = [
        item.name,
        item.spot_name,
        item.area_label,
        item.description,
        item.specialty,
        item.location,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      const query = searchTerm.trim().toLowerCase()
      const matchesSearch = searchableText.includes(query)
      const matchesFilter =
        activeFilter === 'Semua' ||
        (activeFilter === 'Halal'
          ? Boolean(item.is_halal)
          : (FILTER_TERMS[activeFilter] || []).some((term) => searchableText.includes(term)))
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
            Nikmati cita rasa khas Batak Toba, kopi lokal, dan sajian di sekitar Danau Toba.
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
                  className={`min-h-11 cursor-pointer rounded-full border-2 px-3.5 text-xs ${
                    activeFilter === filter
                      ? 'border-deepMaroon bg-ulosRed font-bold text-white'
                      : 'border-transparent bg-gray-100 font-semibold text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-gray-500">Memuat kuliner lokal...</p>
        ) : loadError ? (
          <div className="bg-white rounded-xl border border-red-200 p-6 text-sm text-red-700" role="alert">
            {loadError}
          </div>
        ) : culinaries.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-600">
            Belum ada data kuliner. Data akan tampil setelah ditambahkan oleh admin.
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
            Data kuliner tidak ditemukan.
          </div>
        ) : (
          <>
            <p className="mb-4 text-xs text-gray-600" aria-live="polite">
              Menampilkan {filtered.length} dari {culinaries.length} data kuliner
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.spot_name || item.name || ''}
                      width="640"
                      height="480"
                      className="w-full aspect-[4/3] object-cover"
                    />
                  ) : (
                    <div className="w-full aspect-[4/3] bg-gray-100" aria-hidden="true" />
                  )}
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-lakeBlue">
                        {item.area_label || item.location || ''}
                      </span>
                      {item.is_halal && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                          Halal
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-base text-charcoalToba mt-1">
                      {item.spot_name || item.name}
                    </h3>
                    {item.spot_name && (
                      <p className="text-xs text-gray-600 mt-1.5 flex items-center gap-1.5">
                        <Utensils aria-hidden="true" className="w-3.5 h-3.5 text-ulosRed shrink-0" />
                        <span>{item.name}</span>
                      </p>
                    )}
                    {item.description && (
                      <p className="text-xs text-gray-500 mt-2 line-clamp-3">{item.description}</p>
                    )}
                    {Array.isArray(item.menu_items) && item.menu_items.length > 0 && (
                      <p className="mt-2 text-[11px] text-gray-600">
                        Menu: {item.menu_items.join(', ')}
                      </p>
                    )}
                    {(item.operating_hours || item.contact) && (
                      <p className="mt-1 text-[11px] text-gray-500">
                        {[item.operating_hours, item.contact].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="border-t border-gray-100 px-4 py-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">Perkiraan harga / orang</span>
                    <span className="font-heading font-bold text-ulosRed">
                      {formatRupiah(item.price_estimate ?? item.price_range)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBookingItem(item)}
                    className="mt-3 w-full rounded-lg bg-ulosRed px-3 py-2.5 text-xs font-semibold text-white hover:bg-deepMaroon"
                  >
                    Reservasi meja
                  </button>
                </div>
              </div>
            ))}
            </div>
          </>
        )}
      </div>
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