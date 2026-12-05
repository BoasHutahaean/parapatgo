import { useEffect, useMemo, useState } from 'react'
import { MapPin, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'

const CATEGORIES = ['Semua', 'Danau', 'Alam', 'Sejarah', 'Budaya', 'Ekowisata']
const CATEGORY_TERMS = {
  Danau: ['danau', 'pantai'],
  Alam: ['alam'],
  Sejarah: ['sejarah', 'histor'],
  Budaya: ['budaya', 'adat'],
  Ekowisata: ['ekowisata', 'eco wisata', 'eco-wisata'],
}

const formatRupiah = (amount) => {
  if (amount === null || amount === undefined || String(amount).trim() === '') {
    return 'Belum dicantumkan'
  }
  const value = Number(amount)
  if (!Number.isFinite(value)) return 'Belum dicantumkan'
  if (value === 0) return 'Gratis'
  return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
  }).format(value)
}

export default function Destinations() {
  const navigate = useNavigate()
  const [destinations, setDestinations] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategory, setActiveCategory] = useState('Semua')

  useEffect(() => {
    async function fetchDestinations() {
      try {
        setDestinations(await api.catalog.list('destinations'))
      } catch (error) {
        setLoadError(
          error instanceof Error
            ? `Destinasi gagal dimuat: ${error.message}`
            : 'Destinasi gagal dimuat. Silakan coba lagi.'
        )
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
        (CATEGORY_TERMS[activeCategory] || []).some((term) => categoryText.includes(term))
      const query = searchTerm.trim().toLowerCase()
      const searchableText = [dest.name, dest.category, dest.area_label, dest.description]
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
            Jelajahi panorama Danau Toba, ekowisata, dan situs budaya Batak di sekitar Parapat.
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
                className={`min-h-11 cursor-pointer rounded-full border-2 px-3.5 text-xs ${
                  activeCategory === cat
                    ? 'border-deepMaroon bg-ulosRed font-bold text-white'
                    : 'border-transparent bg-gray-100 font-semibold text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
            </div>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-gray-500">Memuat destinasi wisata...</p>
        ) : loadError ? (
          <div className="bg-white rounded-xl border border-red-200 p-6 text-sm text-red-700" role="alert">
            {loadError}
          </div>
        ) : destinations.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-600">
            Belum ada destinasi. Data akan tampil setelah ditambahkan oleh admin.
          </div>
        ) : filteredDestinations.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
            Destinasi tidak ditemukan.
          </div>
        ) : (
          <>
            <p className="mb-4 text-xs text-gray-600" aria-live="polite">
              Menampilkan {filteredDestinations.length} dari {destinations.length} destinasi
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredDestinations.map((dest) => (
              <div
                key={dest.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {dest.image_url ? (
                    <img
                      src={dest.image_url}
                      alt={dest.name || ''}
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
                        {dest.category}
                      </span>
                      {dest.needs_verification && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                          Perlu verifikasi
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-base text-charcoalToba mt-1">
                      {dest.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1.5 line-clamp-3">
                      {dest.description}
                    </p>
                    {(dest.address || dest.opening_hours || dest.contact) && (
                      <div className="mt-3 space-y-1 text-[11px] text-gray-600">
                        {dest.address && (
                          <p className="flex items-start gap-1">
                            <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                            {dest.address}
                          </p>
                        )}
                        {dest.opening_hours && <p>Jam: {dest.opening_hours}</p>}
                        {dest.contact && <p>Kontak: {dest.contact}</p>}
                      </div>
                    )}
                    {Array.isArray(dest.facilities) && dest.facilities.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {dest.facilities.map((facility) => (
                          <span key={facility} className="rounded bg-warmGray px-2 py-1 text-[10px] text-gray-600">
                            {facility}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t border-gray-100 px-4 py-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">Tiket masuk</span>
                    <span className="font-heading font-bold text-ulosRed">{formatRupiah(dest.ticket_price)}</span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([dest.name, dest.address || dest.area_label].filter(Boolean).join(' '))}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 rounded-lg border border-gray-200 px-2 py-2 text-center text-[11px] font-semibold text-charcoalToba hover:border-tobaTeal"
                    >
                      Lihat peta
                    </a>
                    <button
                      type="button"
                      onClick={() => navigate('/itinerary', {
                        state: { itineraryItem: { type: 'destination', itemId: String(dest.id) } },
                      })}
                      className="flex-1 rounded-lg bg-ulosRed px-2 py-2 text-[11px] font-semibold text-white hover:bg-deepMaroon"
                    >
                      Tambah ke rencana
                    </button>
                  </div>
                </div>
              </div>
            ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}