import { useEffect, useMemo, useState } from 'react'
import { Search, Utensils } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

export default function Culinaries() {
  const [culinaries, setCulinaries] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [halalOnly, setHalalOnly] = useState(false)

  useEffect(() => {
    async function fetchCulinaries() {
      setLoading(true)
      const { data, error } = await supabase
        .from('culinaries')
        .select('*')
        .order('id', { ascending: true })

      if (!error && data) {
        setCulinaries(data)
      }
      setLoading(false)
    }
    fetchCulinaries()
  }, [])

  const filtered = useMemo(() => {
    return culinaries.filter((item) => {
      const matchesHalal = !halalOnly || Boolean(item.is_halal)
      const matchesSearch =
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.specialty || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.location || '').toLowerCase().includes(searchTerm.toLowerCase())
      return matchesHalal && matchesSearch
    })
  }, [culinaries, halalOnly, searchTerm])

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
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari rumah makan, menu, atau lokasi..."
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-ulosRed"
            />
          </div>

          <button
            type="button"
            onClick={() => setHalalOnly((prev) => !prev)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border transition ${
              halalOnly
                ? 'bg-tobaTeal text-white border-tobaTeal'
                : 'bg-warmGray text-charcoalToba border-gray-200 hover:border-tobaTeal'
            }`}
          >
            {halalOnly ? 'Menampilkan: Ramah Muslim / Halal' : 'Filter: Halal / Ramah Muslim'}
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-gray-500">Memuat kuliner lokal...</p>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
            Data kuliner tidak ditemukan.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <img
                    src={
                      item.image_url ||
                      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1000&q=80'
                    }
                    alt={item.name}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-tobaTeal">
                        {item.location || 'Parapat'}
                      </span>
                      {item.is_halal && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                          Halal
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-base text-charcoalToba mt-1">
                      {item.name}
                    </h3>
                    <p className="text-xs text-gray-600 mt-1.5 flex items-center gap-1.5">
                      <Utensils className="w-3.5 h-3.5 text-ulosRed shrink-0" />
                      <span>{item.specialty || 'Menu khas daerah'}</span>
                    </p>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="text-gray-400">Kisaran harga</span>
                  <span className="font-heading font-bold text-ulosRed">
                    {item.price_range || 'Hubungi mitra'}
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