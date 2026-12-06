import { useEffect, useMemo, useState } from 'react'
import { MapPin, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { getProductImage, DESTINATIONS as FALLBACK_DESTINATIONS } from '../data/catalogData'
import ProductDetailModal from '../components/ProductDetailModal'

const CATEGORIES = ['Semua', 'Danau', 'Alam', 'Sejarah', 'Budaya', 'Ekowisata']

const formatRupiah = (amount) => {
  if (amount === null || amount === undefined || String(amount).trim() === '') {
    return 'Hubungi pengelola'
  }
  const value = Number(amount)
  if (!Number.isFinite(value)) return 'Hubungi pengelola'
  if (value === 0) return 'Gratis'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function Destinations() {
  const navigate = useNavigate()
  const [destinations, setDestinations] = useState(FALLBACK_DESTINATIONS)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategory, setActiveCategory] = useState('Semua')
  const [detailDestination, setDetailDestination] = useState(null)

  useEffect(() => {
    async function fetchDestinations() {
      try {
        const result = await api.catalog.list('destinations')
        if (result && result.length > 0) {
          setDestinations(result)
        }
      } catch (error) {
        console.warn('Menggunakan data destinasi lokal:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchDestinations()
  }, [])

  const filteredDestinations = useMemo(() => {
    return destinations.filter((dest) => {
      const categoryText = String(dest.category || '').toLowerCase()
      const matchesCat =
        activeCategory === 'Semua' ||
        categoryText.includes(activeCategory.toLowerCase())

      const query = searchTerm.trim().toLowerCase()
      const searchableText = [dest.name, dest.category, dest.area_label, dest.address, dest.desc, dest.description]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      const matchesSearch = searchableText.includes(query)
      return matchesCat && matchesSearch
    })
  }, [destinations, activeCategory, searchTerm])

  return (
    <div>
      {/* Header */}
      <div className="bg-lakeBlue text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-[11px] font-bold tracking-widest uppercase text-creamToba">
            DESTINASI WISATA
          </span>
          <h1 className="font-heading text-3xl font-extrabold mt-1">
            Destinasi di Sekitar Parapat
          </h1>
          <p className="text-sm text-teal-100 mt-1">
            Klik kartu destinasi untuk deskripsi lengkap, tiket, jam buka & aktivitas.
          </p>
        </div>
      </div>

      {/* Filter Bar & Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="destination-search" className="mb-1 block text-xs font-semibold text-charcoalToba">
              Cari destinasi
            </label>
            <Search aria-hidden="true" className="w-4 h-4 text-gray-400 absolute left-3 top-9" />
            <input
              id="destination-search"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari destinasi..."
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm hover:border-gray-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-tobaTeal"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-charcoalToba">Kategori</span>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  aria-pressed={activeCategory === cat}
                  className={`min-h-10 cursor-pointer rounded-full border px-3.5 text-xs font-bold transition ${
                    activeCategory === cat
                      ? 'border-ulosRed bg-ulosRed text-white'
                      : 'border-transparent bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredDestinations.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
            Destinasi tidak ditemukan.
          </div>
        ) : (
          <>
            <p className="mb-4 text-xs text-gray-600" aria-live="polite">
              Menampilkan {filteredDestinations.length} destinasi wisata
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredDestinations.map((dest) => (
                <div
                  key={dest.id}
                  onClick={() => setDetailDestination(dest)}
                  className="cursor-pointer bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative h-48 w-full overflow-hidden">
                      <img
                        src={getProductImage(dest, 'destination')}
                        alt={dest.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-tobaTeal px-2.5 py-1 text-[10px] font-semibold text-white">
                        {dest.category}
                      </span>
                    </div>

                    <div className="p-4">
                      <h3 className="font-bold text-base text-charcoalToba group-hover:text-ulosRed transition">
                        {dest.name}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1.5 line-clamp-3">
                        {dest.desc || dest.description}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 p-4 bg-warmGray/40">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="text-gray-600">Tiket masuk</span>
                      <span className="font-heading font-bold text-ulosRed">
                        {dest.ticketText || formatRupiah(dest.ticketPrice ?? dest.ticket_price)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setDetailDestination(dest)
                      }}
                      className="w-full rounded-lg bg-ulosRed px-3 py-2 text-xs font-bold text-white transition hover:bg-deepMaroon"
                    >
                      Lihat Deskripsi Lengkap
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Product Detail Modal */}
      {detailDestination && (
        <ProductDetailModal
          item={detailDestination}
          kind="destination"
          onClose={() => setDetailDestination(null)}
        />
      )}
    </div>
  )
}
