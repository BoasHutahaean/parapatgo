import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Anchor,
  Building2,
  Compass,
  MapPin,
  Package,
  Search,
  Sparkles,
  Utensils,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

const formatRupiah = (amount) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0))

const quickCategories = [
  { label: 'Hotel', to: '/hotel', icon: Building2, color: 'text-ulosRed bg-creamToba' },
  { label: 'Destinasi Wisata', to: '/destinasi', icon: Compass, color: 'text-tobaTeal bg-teal-50' },
  { label: 'Kuliner', to: '/kuliner', icon: Utensils, color: 'text-deepMaroon bg-rose-50' },
  { label: 'Sewa Kapal', to: '/sewa-kapal', icon: Anchor, color: 'text-lakeBlue bg-sky-50' },
  { label: 'Paket Wisata', to: '/paket', icon: Package, color: 'text-ulosRed bg-creamToba' },
  { label: 'Custom Itinerary', to: '/itinerary', icon: Sparkles, color: 'text-tobaTeal bg-teal-50' },
]

export default function Home() {
  const navigate = useNavigate()
  const [searchText, setSearchText] = useState('')
  const [categoryTarget, setCategoryTarget] = useState('/hotel')
  const [hotels, setHotels] = useState([])
  const [destinations, setDestinations] = useState([])
  const [packages, setPackages] = useState([])
  const [culinaries, setCulinaries] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadHomeData() {
      setLoading(true)
      const [hRes, dRes, pRes, cRes] = await Promise.all([
        supabase.from('hotels').select('*').order('id', { ascending: false }).limit(3),
        supabase.from('destinations').select('*').order('id', { ascending: false }).limit(3),
        supabase.from('tour_packages').select('*').order('id', { ascending: false }).limit(2),
        supabase.from('culinaries').select('*').order('id', { ascending: false }).limit(2),
      ])

      if (!hRes.error && hRes.data) setHotels(hRes.data)
      if (!dRes.error && dRes.data) setDestinations(dRes.data)
      if (!pRes.error && pRes.data) setPackages(pRes.data)
      if (!cRes.error && cRes.data) setCulinaries(cRes.data)
      setLoading(false)
    }

    loadHomeData()
  }, [])

  function handleSearch(e) {
    e.preventDefault()
    const query = searchText.trim()
    navigate(query ? `${categoryTarget}?q=${encodeURIComponent(query)}` : categoryTarget)
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-deepMaroon via-ulosRed to-lakeBlue text-white gorga-bg pt-12 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-block text-[11px] font-bold tracking-widest uppercase px-3 py-1 rounded-full bg-white/15 text-creamToba border border-white/20">
              GERBANG WISATA DANAU TOBA · PARAPAT
            </span>
            <h1 className="font-heading text-3xl sm:text-5xl font-extrabold leading-tight mt-4">
              Jelajahi Pesona Parapat & Danau Toba Lebih Mudah
            </h1>
            <p className="text-sm sm:text-base text-rose-50/90 mt-3 max-w-2xl">
              Temukan penginapan tepi danau, destinasi ikonik, kuliner khas Batak, sewa kapal, paket wisata, hingga penyusunan itinerary pribadi dalam satu tempat.
            </p>
          </div>
        </div>
      </section>

      {/* Search Card */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-12 relative z-10">
        <form
          onSubmit={handleSearch}
          className="bg-white rounded-2xl shadow-lg border border-gray-200 p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
        >
          <div className="md:col-span-4">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Kategori
            </label>
            <select
              value={categoryTarget}
              onChange={(e) => setCategoryTarget(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-warmGray text-charcoalToba"
            >
              <option value="/hotel">Hotel & Penginapan</option>
              <option value="/destinasi">Destinasi Wisata</option>
              <option value="/kuliner">Kuliner Lokal</option>
              <option value="/sewa-kapal">Sewa Kapal</option>
              <option value="/paket">Paket Wisata</option>
            </select>
          </div>

          <div className="md:col-span-5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Kata Kunci / Lokasi
            </label>
            <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2.5 bg-warmGray">
              <Search className="w-4 h-4 text-gray-400 shrink-0" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Contoh: Pantai Bebas, Arsik, View Danau..."
                className="bg-transparent text-sm w-full focus:outline-none text-charcoalToba"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-ulosRed hover:bg-deepMaroon text-white font-semibold text-sm transition shadow-sm"
            >
              Cari Sekarang
            </button>
          </div>
        </form>
      </div>

      {/* Quick Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickCategories.map((cat) => {
            const Icon = cat.icon
            return (
              <Link
                key={cat.to}
                to={cat.to}
                className="bg-white rounded-xl border border-gray-200 p-4 hover:border-ulosRed hover:shadow-sm transition flex flex-col items-center text-center gap-2"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${cat.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-charcoalToba">{cat.label}</span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Preview Sections */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {loading ? (
          <p className="text-sm text-gray-500">Memuat data wisata Parapat...</p>
        ) : (
          <>
            <section>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-[11px] font-bold tracking-widest uppercase text-ulosRed">
                    AKOMODASI PILIHAN
                  </span>
                  <h2 className="font-heading text-2xl font-extrabold text-charcoalToba">
                    Hotel & Penginapan di Parapat
                  </h2>
                </div>
                <Link to="/hotel" className="text-xs font-bold text-ulosRed hover:underline">
                  Lihat semua →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {hotels.map((h) => (
                  <div
                    key={h.id}
                    className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <img
                        src={
                          h.image_url ||
                          'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80'
                        }
                        alt={h.name}
                        className="w-full h-44 object-cover"
                      />
                      <div className="p-4">
                        <span className="text-[11px] font-semibold text-tobaTeal">
                          {h.area_tag || h.area || 'Parapat'}
                        </span>
                        <h3 className="font-bold text-base text-charcoalToba mt-0.5">{h.name}</h3>
                        <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                          <MapPin className="w-3.5 h-3.5 text-ulosRed shrink-0" />
                          <span>{h.location_label || h.area || 'Parapat, Danau Toba'}</span>
                        </p>
                      </div>
                    </div>
                    <div className="px-4 py-3 bg-warmGray border-t border-gray-200/70 flex items-center justify-between">
                      <span className="text-xs text-gray-500">Mulai dari</span>
                      <span className="font-heading font-extrabold text-sm text-ulosRed">
                        {formatRupiah(h.price_per_night)} / malam
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-[11px] font-bold tracking-widest uppercase text-tobaTeal">
                    EKSPLORASI LOKAL
                  </span>
                  <h2 className="font-heading text-2xl font-extrabold text-charcoalToba">
                    Destinasi Wisata Populer
                  </h2>
                </div>
                <Link to="/destinasi" className="text-xs font-bold text-tobaTeal hover:underline">
                  Lihat semua →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {destinations.map((d) => (
                  <div
                    key={d.id}
                    className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <img
                        src={
                          d.image_url ||
                          'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1000&q=80'
                        }
                        alt={d.name}
                        className="w-full h-44 object-cover"
                      />
                      <div className="p-4">
                        <span className="text-[11px] font-semibold text-tobaTeal">
                          {d.category || 'Destinasi'}
                        </span>
                        <h3 className="font-bold text-base text-charcoalToba mt-0.5">{d.name}</h3>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{d.description}</p>
                      </div>
                    </div>
                    <div className="px-4 py-3 bg-warmGray border-t border-gray-200/70 flex items-center justify-between text-xs">
                      <span className="text-gray-500">{d.area_label || 'Parapat'}</span>
                      <span className="font-bold text-charcoalToba">
                        {Number(d.ticket_price) > 0 ? formatRupiah(d.ticket_price) : 'Gratis / Donasi'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-heading text-xl font-extrabold text-charcoalToba">
                    Paket Wisata Unggulan
                  </h2>
                  <Link to="/paket" className="text-xs font-bold text-ulosRed hover:underline">
                    Semua paket →
                  </Link>
                </div>
                <div className="space-y-4">
                  {packages.map((p) => (
                    <div
                      key={p.id}
                      className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {p.image_url && (
                          <img
                            src={p.image_url}
                            alt={p.title}
                            className="w-16 h-16 rounded-xl object-cover shrink-0 border border-gray-200"
                          />
                        )}
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-creamToba text-deepMaroon">
                            {p.tier_badge || p.package_type || p.duration_label}
                          </span>
                          <h3 className="font-bold text-base text-charcoalToba mt-1 truncate">
                            {p.title}
                          </h3>
                          <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                            {p.description || p.duration_label}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-heading font-extrabold text-sm text-ulosRed">
                          {formatRupiah(p.price_per_person)}
                        </div>
                        <div className="text-[11px] text-gray-500">/ orang</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-heading text-xl font-extrabold text-charcoalToba">
                    Kuliner Khas Sekitar Parapat
                  </h2>
                  <Link to="/kuliner" className="text-xs font-bold text-tobaTeal hover:underline">
                    Semua kuliner →
                  </Link>
                </div>
                <div className="space-y-4">
                  {culinaries.map((c) => (
                    <div
                      key={c.id}
                      className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {c.image_url && (
                          <img
                            src={c.image_url}
                            alt={c.name}
                            className="w-16 h-16 rounded-xl object-cover shrink-0 border border-gray-200"
                          />
                        )}
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-teal-50 text-tobaTeal">
                            {c.is_halal ? 'Halal' : 'Kuliner Lokal'}
                          </span>
                          <h3 className="font-bold text-base text-charcoalToba mt-1 truncate">
                            {c.name}
                          </h3>
                          <p className="text-xs text-gray-500 mt-0.5 truncate">
                            {c.spot_name} · {c.area_label || 'Parapat'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-heading font-extrabold text-sm text-charcoalToba">
                          {formatRupiah(c.price_estimate)}
                        </div>
                        <div className="text-[11px] text-gray-500">perkiraan</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </>
        )}
      </div>
    </div>
  )
}