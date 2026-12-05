import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

const formatRupiah = (amount) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0))

export default function Packages() {
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterType, setFilterType] = useState('all')
  const [participants, setParticipants] = useState(2)

  useEffect(() => {
    async function fetchPackages() {
      setLoading(true)
      const { data, error } = await supabase
        .from('tour_packages')
        .select('*')
        .order('id', { ascending: true })

      if (!error && data) {
        setPackages(data)
      }
      setLoading(false)
    }
    fetchPackages()
  }, [])

  const filteredPackages = useMemo(() => {
    if (filterType === 'all') return packages
    return packages.filter((p) => p.package_type === filterType)
  }, [packages, filterType])

  const safeParticipants = Math.max(1, Number(participants) || 1)

  return (
    <div>
      <div className="bg-charcoalToba text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-[11px] font-bold tracking-widest uppercase text-goldToba">
            PAKET WISATA
          </span>
          <h1 className="font-heading text-3xl font-extrabold mt-1">
            Paket Hemat & Komplit Danau Toba
          </h1>
          <p className="text-sm text-gray-300 mt-1">
            Bundling perjalanan praktis dengan estimasi harga otomatis sesuai jumlah peserta.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: 'Semua Paket' },
              { key: 'hemat', label: 'Paket Hemat' },
              { key: 'komplit', label: 'Paket Komplit' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilterType(tab.key)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                  filterType === tab.key
                    ? 'bg-ulosRed text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="pkg-participants" className="font-semibold text-gray-600">
              Jumlah Peserta:
            </label>
            <input
              id="pkg-participants"
              type="number"
              min="1"
              value={participants}
              onChange={(e) => setParticipants(e.target.value)}
              className="w-20 border border-gray-200 rounded-lg px-2.5 py-1.5 text-sm font-semibold bg-warmGray"
            />
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-gray-500">Memuat paket wisata...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPackages.map((pkg) => {
              const subtotal = Number(pkg.price_per_person || 0) * safeParticipants
              return (
                <div
                  key={pkg.id}
                  className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <img
                      src={
                        pkg.image_url ||
                        'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1000&q=80'
                      }
                      alt={pkg.title}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded bg-creamToba text-deepMaroon">
                          {pkg.package_type}
                        </span>
                        {pkg.duration && (
                          <span className="text-xs font-medium text-tobaTeal">
                            {pkg.duration}
                          </span>
                        )}
                      </div>
                      <h3 className="font-heading text-lg font-extrabold text-charcoalToba mt-2">
                        {pkg.title}
                      </h3>

                      <ul className="mt-3 space-y-1.5">
                        {(pkg.included_items || []).map((inc) => (
                          <li key={inc} className="text-xs text-gray-600 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-tobaTeal shrink-0" />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="px-5 py-4 bg-warmGray border-t border-gray-200/70 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-[11px] text-gray-500 block">
                        {formatRupiah(pkg.price_per_person)} / orang
                      </span>
                      <span className="font-heading font-extrabold text-base text-ulosRed">
                        Total {safeParticipants} orang: {formatRupiah(subtotal)}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}