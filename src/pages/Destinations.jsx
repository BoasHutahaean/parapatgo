import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

const CATEGORIES = ['Semua', 'Danau', 'Alam', 'Sejarah', 'Budaya', 'Ekowisata']

const formatRupiah = (amount) =>
  Number(amount) === 0
    ? 'Gratis'
    : new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
      }).format(Number(amount || 0))

export default function Destinations() {
  const [destinations, setDestinations] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategory, setActiveCategory] = useState('Semua')

  useEffect(() => {
    async function fetchDestinations() {
      setLoading(true)
      const { data, error } = await supabase
        .from('destinations')
        .select('*')
        .order('id', { ascending: true })

      if (!error && data) {
        setDestinations(data)
      }
      setLoading(false)
    }
    fetchDestinations()
  }, [])

  const filteredDestinations = useMemo(() => {
    return destinations.filter((dest) => {
      const matchesCat = activeCategory === 'Semua' || dest.category === activeCategory
      const matchesSearch =
        dest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (dest.description || '').toLowerCase().includes(searchTerm.toLowerCase())
      return matchesCat && matchesSearch
    })
  }, [destinations, activeCategory, searchTerm])

  return (
    <div>
      {/* Header */}
      <div className="bg-lakeBlue text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-[11px] font-bold tracking-widest uppercase text-goldToba">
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
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari destinasi..."
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-tobaTeal"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  activeCategory === cat
                    ? 'bg-ulosRed text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-gray-500">Memuat destinasi wisata...</p>
        ) : filteredDestinations.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
            Destinasi tidak ditemukan.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredDestinations.map((dest) => (
              <div
                key={dest.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <img
                    src={dest.image_url}
                    alt={dest.name}
                    className="w-full h-44 object-cover"
                  />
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
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="text-gray-400">Tiket masuk</span>
                  <span className="font-heading font-bold text-tobaTeal">
                    {formatRupiah(dest.ticket_price)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}