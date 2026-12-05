import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Anchor,
  ArrowRight,
  BedDouble,
  Building2,
  CalendarDays,
  Compass,
  MapPin,
  Package,
  Search,
  Sparkles,
  Utensils,
  Users,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

const formatRupiah = (amount) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0))

const quickCategories = [
  { label: 'Hotel & Penginapan', to: '/hotel', icon: Building2, color: 'text-ulosRed bg-creamToba' },
  { label: 'Destinasi Wisata', to: '/destinasi', icon: Compass, color: 'text-tobaTeal bg-teal-50' },
  { label: 'Kuliner', to: '/kuliner', icon: Utensils, color: 'text-deepMaroon bg-rose-50' },
  { label: 'Sewa Kapal', to: '/sewa-kapal', icon: Anchor, color: 'text-lakeBlue bg-sky-50' },
  { label: 'Paket Wisata', to: '/paket', icon: Package, color: 'text-ulosRed bg-creamToba' },
  { label: 'Custom Itinerary', to: '/itinerary', icon: Sparkles, color: 'text-tobaTeal bg-teal-50' },
]

function SectionHeading({ eyebrow, title, description, to, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <span className="text-[11px] font-bold tracking-widest uppercase text-ulosRed">
          {eyebrow}
        </span>
        <h2 className="font-heading text-2xl font-extrabold text-charcoalToba mt-1">
          {title}
        </h2>
        {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
      </div>
      {to && (
        <Link to={to} className="inline-flex items-center gap-1 text-xs font-bold text-ulosRed hover:underline">
          {action}
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  )
}

function CatalogMessage({ children }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white px-5 py-8 text-center text-sm text-gray-500">
      {children}
    </div>
  )
}

function CatalogImage({ src, alt, className }) {
  return src ? (
    <img src={src} alt={alt} className={className} />
  ) : (
    <div aria-hidden="true" className={`${className} bg-gray-200`} />
  )
}

export default function Home() {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchText, setSearchText] = useState('')
  const [categoryTarget, setCategoryTarget] = useState('/hotel')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState('2')
  const [rooms, setRooms] = useState('1')
  const [mapPlace, setMapPlace] = useState('Parapat, Girsang Sipangan Bolon')
  const [minDate] = useState(() => {
    const today = new Date()
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  })
  const [hotels, setHotels] = useState([])
  const [destinations, setDestinations] = useState([])
  const [packages, setPackages] = useState([])
  const [culinaries, setCulinaries] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadWarning, setLoadWarning] = useState(false)

  useEffect(() => {
    if (loading) return undefined
    const sectionId = location.hash.slice(1)
    if (!sectionId) return undefined

    const frame = requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
    return () => cancelAnimationFrame(frame)
  }, [location.hash, loading])

  useEffect(() => {
    async function loadHomeData() {
      setLoading(true)
      const results = await Promise.allSettled([
        supabase.from('hotels').select('*').order('id', { ascending: false }).limit(4),
        supabase.from('destinations').select('*').order('id', { ascending: false }).limit(4),
        supabase.from('tour_packages').select('*').order('id', { ascending: false }).limit(10),
        supabase.from('culinaries').select('*').order('id', { ascending: false }).limit(4),
      ])
      const labels = ['hotels', 'destinations', 'tour packages', 'culinaries']
      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          console.error(`Unable to load homepage ${labels[index]}`, result.reason)
        } else if (result.value.error) {
          console.error(`Unable to load homepage ${labels[index]}`, result.value.error)
        }
      })
      const [hotelResult, destinationResult, packageResult, culinaryResult] = results.map(
        (result) => (result.status === 'fulfilled' ? result.value : null)
      )

      if (hotelResult?.data) setHotels(hotelResult.data)
      if (destinationResult?.data) setDestinations(destinationResult.data)
      if (packageResult?.data) setPackages(packageResult.data)
      if (culinaryResult?.data) setCulinaries(culinaryResult.data)
      setLoadWarning(
        results.some(
          (result) => result.status === 'rejected' || Boolean(result.value.error)
        )
      )
      setLoading(false)
    }

    loadHomeData()
  }, [])

  function handleSearch(event) {
    event.preventDefault()
    const params = new URLSearchParams()
    const query = searchText.trim()

    if (query) params.set('q', query)
    if (categoryTarget === '/hotel') {
      if (checkIn) params.set('checkin', checkIn)
      if (checkOut) params.set('checkout', checkOut)
      params.set('guests', guests)
      params.set('rooms', rooms)
    }

    const queryString = params.toString()
    navigate(queryString ? `${categoryTarget}?${queryString}` : categoryTarget)
  }

  const packageCategory = (item) =>
    `${item.package_type || ''} ${item.tier_badge || ''}`.toLowerCase()
  const budgetPackages = packages.filter((item) => packageCategory(item).includes('hemat')).slice(0, 3)
  const completePackages = packages.filter((item) => packageCategory(item).includes('komplit')).slice(0, 3)
  const otherPackages = packages
    .filter((item) => !packageCategory(item).includes('hemat') && !packageCategory(item).includes('komplit'))
    .slice(0, 3)
  const mapPlaces = destinations.slice(0, 3)
  const cultureDestinations = destinations
    .filter((item) => /budaya|sejarah/i.test(item.category || ''))
    .slice(0, 2)

  function renderPackageCards(items, emptyMessage) {
    if (loading) return <CatalogMessage>Memuat paket wisata...</CatalogMessage>
    if (items.length === 0) return <CatalogMessage>{emptyMessage}</CatalogMessage>

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {items.map((item) => (
          <Link
            key={item.id}
            to="/paket"
            className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <CatalogImage
              src={item.image_url}
              alt={item.title}
              className="h-48 w-full object-cover"
            />
            <div className="p-4">
              <div className="flex items-center gap-2">
                <span className="rounded bg-creamToba px-2.5 py-1 text-[10px] font-bold uppercase text-deepMaroon">
                  {item.tier_badge || item.package_type || 'Paket Wisata'}
                </span>
                {item.duration_label && (
                  <span className="text-[10px] font-semibold text-tobaTeal">
                    {item.duration_label}
                  </span>
                )}
              </div>
              <h3 className="font-heading text-base font-extrabold text-charcoalToba mt-2">
                {item.title}
              </h3>
              {Array.isArray(item.included_items) && item.included_items.length > 0 ? (
                <ul className="mt-3 space-y-1.5">
                  {item.included_items.slice(0, 3).map((included) => (
                    <li key={included} className="text-xs text-gray-600">
                      <span className="mr-1.5 text-tobaTeal">•</span>
                      {included}
                    </li>
                  ))}
                </ul>
              ) : item.description ? (
                <p className="mt-3 text-xs text-gray-600 line-clamp-2">
                  {item.description}
                </p>
              ) : null}
              <div className="mt-4 border-t border-gray-100 pt-3">
                <span className="block text-[11px] text-gray-500">Mulai dari</span>
                <span className="font-heading font-extrabold text-ulosRed">
                  {formatRupiah(item.price_per_person)} <span className="text-xs font-medium">/ orang</span>
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    )
  }

  return (
    <div>
      <section id="beranda" className="home-hero relative scroll-mt-24 text-white pt-12 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-block text-[11px] font-bold tracking-widest uppercase text-goldToba">
              LIBURAN TOBA, SATU PESANAN.
            </span>
            <h1 className="font-heading text-3xl sm:text-5xl font-extrabold leading-tight mt-4">
              Jelajahi Keindahan Danau Toba
            </h1>
            <p className="text-sm sm:text-base text-white/90 mt-3 max-w-2xl">
              Temukan penginapan, destinasi wisata, dan pengalaman terbaik di Parapat dalam satu platform.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#kategori"
                className="inline-flex items-center gap-2 rounded-lg bg-ulosRed px-5 py-3 text-sm font-bold text-white transition hover:bg-deepMaroon"
              >
                Mulai Jelajahi <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                to="/paket"
                className="inline-flex items-center gap-2 rounded-lg border border-white/70 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Lihat Paket Wisata
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="home-search max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-10">
        <form
          onSubmit={handleSearch}
          className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end rounded-xl border border-gray-200 bg-white p-4 shadow-lg"
        >
          <div className="md:col-span-2">
            <label htmlFor="home-search-category" className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Layanan
            </label>
            <select
              id="home-search-category"
              value={categoryTarget}
              onChange={(event) => setCategoryTarget(event.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-warmGray px-3 py-2.5 text-sm text-charcoalToba"
            >
              <option value="/hotel">Hotel</option>
              <option value="/destinasi">Destinasi</option>
              <option value="/kuliner">Kuliner</option>
              <option value="/sewa-kapal">Sewa kapal</option>
              <option value="/paket">Paket wisata</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <label htmlFor="home-search-text" className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Destinasi
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-warmGray px-3 py-2.5">
              <MapPin className="w-4 h-4 shrink-0 text-ulosRed" />
              <input
                id="home-search-text"
                type="text"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Parapat, Danau Toba"
                className="w-full bg-transparent text-sm text-charcoalToba focus:outline-none"
              />
            </div>
          </div>
          <div className="md:col-span-2">
            <label htmlFor="home-checkin" className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Check-in
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-warmGray px-2.5 py-2">
              <CalendarDays className="w-4 h-4 shrink-0 text-gray-400" />
              <input
                id="home-checkin"
                type="date"
                value={checkIn}
                min={minDate}
                onChange={(event) => setCheckIn(event.target.value)}
                className="w-full bg-transparent text-xs text-charcoalToba"
              />
            </div>
          </div>
          <div className="md:col-span-2">
            <label htmlFor="home-checkout" className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Check-out
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-warmGray px-2.5 py-2">
              <CalendarDays className="w-4 h-4 shrink-0 text-gray-400" />
              <input
                id="home-checkout"
                type="date"
                value={checkOut}
                min={checkIn || minDate}
                onChange={(event) => setCheckOut(event.target.value)}
                className="w-full bg-transparent text-xs text-charcoalToba"
              />
            </div>
          </div>
          <div className="md:col-span-1">
            <label htmlFor="home-guests" className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Tamu
            </label>
            <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-warmGray px-2 py-2">
              <Users className="w-4 h-4 shrink-0 text-gray-400" />
              <input
                id="home-guests"
                type="number"
                min="1"
                value={guests}
                onChange={(event) => setGuests(event.target.value)}
                className="w-full bg-transparent text-sm text-charcoalToba"
              />
            </div>
          </div>
          <div className="md:col-span-1">
            <label htmlFor="home-rooms" className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Kamar
            </label>
            <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-warmGray px-2 py-2">
              <BedDouble className="w-4 h-4 shrink-0 text-gray-400" />
              <input
                id="home-rooms"
                type="number"
                min="1"
                value={rooms}
                onChange={(event) => setRooms(event.target.value)}
                className="w-full bg-transparent text-sm text-charcoalToba"
              />
            </div>
          </div>
          <div className="md:col-span-1">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-ulosRed px-3 py-2.5 text-sm font-bold text-white transition hover:bg-deepMaroon"
            >
              <Search className="w-4 h-4" />
              Cari
            </button>
          </div>
        </form>
      </div>

      <section id="kategori" className="home-categories max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 scroll-mt-24">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickCategories.map((category) => {
            const Icon = category.icon
            return (
              <Link
                key={category.to}
                to={category.to}
                className="flex flex-col items-center gap-2 rounded-xl border border-gray-200 bg-white p-4 text-center transition hover:border-ulosRed hover:shadow-sm"
              >
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${category.color}`}>
                  <Icon className="w-5 h-5" />
                </span>
                <span className="text-xs font-bold text-charcoalToba">{category.label}</span>
              </Link>
            )
          })}
        </div>
      </section>

      <div className="home-sections max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loadWarning && (
          <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Sebagian katalog belum dapat dimuat. Silakan coba lagi beberapa saat.
          </p>
        )}

        <section id="hotel" className="home-section scroll-mt-24">
          <SectionHeading
            eyebrow="REKOMENDASI"
            title="Hotel Pilihan di Parapat"
            description="Harga referensi per malam — dikonfirmasi mitra sebelum menginap."
            to="/hotel"
            action="Lihat semua hotel"
          />
          {loading ? (
            <CatalogMessage>Memuat daftar hotel...</CatalogMessage>
          ) : hotels.length === 0 ? (
            <CatalogMessage>Belum ada data hotel untuk ditampilkan.</CatalogMessage>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {hotels.map((hotel) => (
                <Link
                  key={hotel.id}
                  to={`/hotel?q=${encodeURIComponent(hotel.name)}`}
                  className="overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <CatalogImage
                    src={hotel.image_url}
                    alt={hotel.name}
                    className="h-48 w-full object-cover"
                  />
                  <div className="p-4">
                    <span className="text-[11px] font-semibold text-tobaTeal">
                      {hotel.area_tag || hotel.area || 'Parapat'}
                    </span>
                    <h3 className="font-heading text-base font-extrabold text-charcoalToba mt-1">
                      {hotel.name}
                    </h3>
                    <p className="mt-1 flex items-start gap-1.5 text-xs text-gray-500">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ulosRed" />
                      <span>{hotel.location_label || hotel.address || hotel.area || 'Parapat'}</span>
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t border-gray-100 bg-warmGray px-4 py-3">
                    <span className="text-[11px] text-gray-500">Mulai dari (estimasi)</span>
                    <span className="font-heading text-sm font-extrabold text-ulosRed">
                      {formatRupiah(hotel.price_per_night)} <span className="text-[10px] font-medium">/ malam</span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section id="destinasi" className="home-section scroll-mt-24">
          <SectionHeading
            eyebrow="POPULER"
            title="Destinasi Wisata Parapat"
            to="/destinasi"
            action="Semua destinasi"
          />
          {loading ? (
            <CatalogMessage>Memuat destinasi wisata...</CatalogMessage>
          ) : destinations.length === 0 ? (
            <CatalogMessage>Belum ada data destinasi untuk ditampilkan.</CatalogMessage>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {destinations.map((destination) => {
                const hasTicketPrice =
                  destination.ticket_price !== null && destination.ticket_price !== undefined
                const ticketPrice = Number(destination.ticket_price)
                return (
                  <Link
                    key={destination.id}
                    to="/destinasi"
                    className="overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <CatalogImage
                      src={destination.image_url}
                      alt={destination.name}
                      className="h-48 w-full object-cover"
                    />
                    <div className="p-4">
                      <span className="text-[11px] font-semibold text-tobaTeal">
                        {destination.category || 'Destinasi'}
                      </span>
                      <h3 className="font-heading text-base font-extrabold text-charcoalToba mt-1">
                        {destination.name}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-gray-500 line-clamp-3">
                        {destination.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 text-xs">
                      <span className="text-gray-500">Tiket masuk</span>
                      <span className="font-bold text-charcoalToba">
                        {!hasTicketPrice ? 'Perlu konfirmasi' : ticketPrice === 0 ? 'Gratis' : formatRupiah(ticketPrice)}
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </section>

        <div id="paket" className="space-y-12 scroll-mt-24">
          <section id="paket-hemat" className="home-section scroll-mt-24">
            <SectionHeading
              eyebrow="PAKET HEMAT"
              title="Liburan Toba dengan Budget Bersahabat"
              description="Hotel, kapal wisata, destinasi, dan kuliner lokal — satu harga per orang."
              to="/paket"
              action="Semua Paket Hemat"
            />
            {renderPackageCards(budgetPackages, 'Belum ada paket hemat untuk ditampilkan.')}
          </section>

          <section id="sewa-kapal" className="home-section scroll-mt-24">
            <SectionHeading
              eyebrow="PAKET KOMPLIT"
              title="Pengalaman Lengkap, Tanpa Repot"
              description="Termasuk pengalaman kapal wisata dan pilihan layanan lokal."
              to="/sewa-kapal"
              action="Lihat layanan kapal"
            />
            {renderPackageCards(completePackages, 'Belum ada paket komplit untuk ditampilkan.')}
          </section>

          {otherPackages.length > 0 && (
            <section className="home-section">
              <SectionHeading
                eyebrow="PAKET WISATA"
                title="Pilihan Paket Lainnya"
                to="/paket"
                action="Semua paket"
              />
              {renderPackageCards(otherPackages, 'Belum ada paket lainnya.')}
            </section>
          )}
        </div>

        <section id="kuliner" className="home-section scroll-mt-24">
          <SectionHeading
            eyebrow="KULINER LOKAL"
            title="Tempat Makan Favorit"
            description="Direktori UMKM kuliner di sekitar destinasi wisata."
            to="/kuliner"
            action="Direktori kuliner"
          />
          {loading ? (
            <CatalogMessage>Memuat kuliner lokal...</CatalogMessage>
          ) : culinaries.length === 0 ? (
            <CatalogMessage>Belum ada data kuliner untuk ditampilkan.</CatalogMessage>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {culinaries.map((item) => (
                <Link
                  key={item.id}
                  to="/kuliner"
                  className="overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <CatalogImage
                    src={item.image_url}
                    alt={item.name}
                    className="h-48 w-full object-cover"
                  />
                  <div className="p-4">
                    <span className="text-[11px] font-semibold text-tobaTeal">
                      {item.specialty || 'Kuliner lokal'}
                    </span>
                    <h3 className="font-heading text-base font-extrabold text-charcoalToba mt-1">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 flex items-start gap-1.5 text-xs text-gray-500">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ulosRed" />
                      <span>{item.location || item.spot_name || 'Parapat'}</span>
                    </p>
                  </div>
                  <div className="border-t border-gray-100 px-4 py-3 text-xs">
                    <span className="text-gray-500">Kisaran harga</span>
                    <span className="ml-2 font-bold text-ulosRed">
                      {item.price_range || (item.price_estimate ? formatRupiah(item.price_estimate) : 'Hubungi mitra')}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="home-section grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <span className="text-[11px] font-bold tracking-widest uppercase text-ulosRed">
              PETA WISATA
            </span>
            <h2 className="font-heading text-2xl font-extrabold text-charcoalToba mt-1">
              Parapat dalam Satu Peta
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-600">
              Jelajahi destinasi wisata dan titik layanan di sekitar Parapat melalui satu peta.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {mapPlaces.map((place) => (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => setMapPlace(place.name)}
                  aria-pressed={mapPlace === place.name}
                  className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                    mapPlace === place.name
                      ? 'border-tobaTeal bg-tobaTeal text-white'
                      : 'border-gray-200 bg-white text-charcoalToba hover:border-tobaTeal'
                  }`}
                >
                  {place.name}
                </button>
              ))}
            </div>
          </div>
          <iframe
            title={`Peta ${mapPlace}`}
            src={`https://maps.google.com/maps?q=${encodeURIComponent(mapPlace)}&output=embed`}
            loading="lazy"
            className="home-map-frame h-80 w-full rounded-xl border-0 bg-gray-200"
          />
        </section>

        <section id="itinerary" className="home-section scroll-mt-24 overflow-hidden rounded-2xl bg-deepMaroon text-white">
          <div className="gorga-bg grid grid-cols-1 lg:grid-cols-[1fr_auto] items-center gap-6 p-8 lg:p-12">
            <div>
              <span className="text-[11px] font-bold tracking-widest uppercase text-goldToba">
                CUSTOM ITINERARY
              </span>
              <h2 className="font-heading text-2xl font-extrabold mt-2">
                Susun Perjalanan Toba Versi Anda
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/85">
                Pilih hotel, destinasi, kapal, dan kuliner per hari. Estimasi biaya dihitung otomatis — simpan, lalu pesan dalam satu kali bayar.
              </p>
            </div>
            <Link
              to="/itinerary"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-deepMaroon transition hover:bg-creamToba"
            >
              Buat Itinerary <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        <section className="home-section grid grid-cols-1 lg:grid-cols-2 gap-8 overflow-hidden rounded-2xl bg-white">
          <img
            src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80"
            alt="Budaya Batak Toba"
            className="h-72 w-full object-cover lg:h-full"
          />
          <div className="flex flex-col items-start justify-center p-7 lg:p-10">
            <span className="text-[11px] font-bold tracking-widest uppercase text-ulosRed">
              HORAS! BUDAYA BATAK TOBA
            </span>
            <h2 className="font-heading text-2xl font-extrabold text-charcoalToba mt-2">
              Rasakan Hangatnya Budaya Batak
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              Kenali budaya Batak melalui rumah tradisional, kisah lokal dari pemandu, dan kuliner khas yang disajikan UMKM di sekitar danau.
            </p>
            {cultureDestinations.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {cultureDestinations.map((destination) => (
                  <Link
                    key={destination.id}
                    to="/destinasi"
                    className="rounded-full border border-gray-200 px-3.5 py-2 text-xs font-semibold text-charcoalToba hover:border-ulosRed"
                  >
                    {destination.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="home-section">
          <div className="mb-6 text-center">
            <span className="text-[11px] font-bold tracking-widest uppercase text-ulosRed">
              KENAPA PARAPATGO
            </span>
            <h2 className="font-heading text-2xl font-extrabold text-charcoalToba mt-1">
              Satu Pesanan untuk Seluruh Liburan Toba
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                icon: Package,
                title: 'Paket Hemat & Komplit',
                description: 'Bundling hotel, kapal, destinasi, dan kuliner dalam satu harga transparan.',
              },
              {
                icon: Sparkles,
                title: 'Custom Itinerary',
                description: 'Susun perjalanan hari demi hari sesuai minat dan anggaran Anda.',
              },
              {
                icon: Search,
                title: 'Harga Referensi Transparan',
                description: 'Harga indikatif yang jujur — dikonfirmasi langsung oleh mitra.',
              },
              {
                icon: CalendarDays,
                title: 'E-Voucher QR Digital',
                description: 'Satu pesanan, satu voucher QR yang diverifikasi mitra di lokasi.',
              },
              {
                icon: Users,
                title: 'Mendukung UMKM Lokal',
                description: 'Digitalisasi usaha kuliner, operator kapal, dan penginapan Parapat.',
              },
            ].map((feature) => {
              const Icon = feature.icon
              return (
                <div key={feature.title} className="rounded-xl border border-gray-200 bg-white p-5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-creamToba text-ulosRed">
                    <Icon className="w-5 h-5" />
                  </span>
                  <h3 className="font-heading text-sm font-extrabold text-charcoalToba mt-4">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-gray-500">
                    {feature.description}
                  </p>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}