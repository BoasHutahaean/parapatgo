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
  Users,
  Utensils,
} from 'lucide-react'
import { api } from '../lib/api'
import {
  HOTELS as FALLBACK_HOTELS,
  DESTINATIONS as FALLBACK_DESTINATIONS,
  RESTAURANTS as FALLBACK_CULINARIES,
  BOATS as FALLBACK_BOATS,
  PACKAGES as FALLBACK_PACKAGES,
  getProductImage,
} from '../data/catalogData'
import ProductDetailModal from '../components/ProductDetailModal'
import BookingRequestDialog from '../components/BookingRequestDialog'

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
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
      today.getDate()
    ).padStart(2, '0')}`
  })

  const [hotels, setHotels] = useState(FALLBACK_HOTELS)
  const [destinations, setDestinations] = useState(FALLBACK_DESTINATIONS)
  const [packages, setPackages] = useState(FALLBACK_PACKAGES)
  const [culinaries, setCulinaries] = useState(FALLBACK_CULINARIES)

  // Selected item state for detail modal
  const [detailModal, setDetailModal] = useState(null) // { item, kind }
  const [bookingDialog, setBookingDialog] = useState(null) // { item, kind }

  useEffect(() => {
    const sectionId = location.hash.slice(1)
    if (!sectionId) return undefined

    const frame = requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
    return () => cancelAnimationFrame(frame)
  }, [location.hash])

  useEffect(() => {
    async function loadHomeData() {
      try {
        const [hotelRes, destRes, pkgRes, culRes] = await Promise.allSettled([
          api.catalog.list('hotels'),
          api.catalog.list('destinations'),
          api.catalog.list('tour_packages'),
          api.catalog.list('culinaries'),
        ])

        if (hotelRes.status === 'fulfilled' && hotelRes.value?.length) {
          setHotels(hotelRes.value)
        }
        if (destRes.status === 'fulfilled' && destRes.value?.length) {
          setDestinations(destRes.value)
        }
        if (pkgRes.status === 'fulfilled' && pkgRes.value?.length) {
          setPackages(pkgRes.value)
        }
        if (culRes.status === 'fulfilled' && culRes.value?.length) {
          setCulinaries(culRes.value)
        }
      } catch (err) {
        console.warn('Menggunakan data sampel lokal:', err)
      }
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

  const budgetPackages = packages.filter((item) =>
    (item.type || item.package_type || '').toLowerCase().includes('hemat')
  ).slice(0, 3)

  const completePackages = packages.filter((item) =>
    (item.type || item.package_type || '').toLowerCase().includes('komplit')
  ).slice(0, 3)

  const mapPlaces = destinations.slice(0, 4)
  const cultureDestinations = destinations
    .filter((item) => /budaya|sejarah/i.test(item.category || ''))
    .slice(0, 2)

  return (
    <div>
      {/* Hero */}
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

      {/* Floating Search Bar */}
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

      {/* 6 Quick Categories */}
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
        {/* Recommended Hotels */}
        <section id="hotel" className="home-section scroll-mt-24">
          <SectionHeading
            eyebrow="REKOMENDASI"
            title="Hotel Pilihan di Parapat"
            description="Klik kartu hotel untuk melihat fasilitas & rincian lengkap."
            to="/hotel"
            action="Lihat semua hotel"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {hotels.slice(0, 4).map((hotel) => (
              <div
                key={hotel.id}
                onClick={() => setDetailModal({ item: hotel, kind: 'hotel' })}
                className="group cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="relative">
                    <CatalogImage
                      src={getProductImage(hotel, 'hotel')}
                      alt={hotel.name}
                      className="h-48 w-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-charcoalToba/80 px-2.5 py-1 text-[10px] font-semibold text-white">
                      {hotel.area || hotel.area_tag || 'Parapat'}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-heading text-base font-extrabold text-charcoalToba group-hover:text-ulosRed transition">
                      {hotel.name}
                    </h3>
                    <p className="mt-1 flex items-start gap-1.5 text-xs text-gray-500 line-clamp-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ulosRed" />
                      <span>{hotel.address || hotel.location_label || hotel.area}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-gray-100 bg-warmGray/60 px-4 py-3">
                  <span className="text-[11px] text-gray-500">Mulai dari (estimasi)</span>
                  <span className="font-heading text-sm font-extrabold text-ulosRed">
                    {formatRupiah(hotel.priceMin ?? hotel.price_per_night ?? hotel.price_min)} <span className="text-[10px] font-medium">/ malam</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Popular Destinations */}
        <section id="destinasi" className="home-section scroll-mt-24">
          <SectionHeading
            eyebrow="POPULER"
            title="Destinasi Wisata Parapat"
            description="Klik kartu untuk deskripsi lengkap & rekomendasi aktivitas."
            to="/destinasi"
            action="Semua destinasi"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {destinations.slice(0, 4).map((destination) => (
              <div
                key={destination.id}
                onClick={() => setDetailModal({ item: destination, kind: 'destination' })}
                className="group cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="relative">
                    <CatalogImage
                      src={getProductImage(destination, 'destination')}
                      alt={destination.name}
                      className="h-48 w-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-tobaTeal px-2.5 py-1 text-[10px] font-semibold text-white">
                      {destination.category}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-heading text-base font-extrabold text-charcoalToba group-hover:text-ulosRed transition">
                      {destination.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-gray-500 line-clamp-3">
                      {destination.desc || destination.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 text-xs">
                  <span className="text-gray-500">Tiket masuk</span>
                  <span className="font-bold text-charcoalToba">
                    {destination.ticketText || formatRupiah(destination.ticketPrice ?? destination.ticket_price)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Paket Wisata Hemat & Komplit */}
        <div id="paket" className="space-y-12 scroll-mt-24">
          <section id="paket-hemat" className="home-section scroll-mt-24">
            <SectionHeading
              eyebrow="PAKET HEMAT"
              title="Liburan Toba dengan Budget Bersahabat"
              description="Klik kartu untuk rincian termasuk, jadwal & pilihan pemesanan."
              to="/paket"
              action="Semua Paket Hemat"
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {budgetPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  onClick={() => setDetailModal({ item: pkg, kind: 'package' })}
                  className="group cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-md flex flex-col justify-between"
                >
                  <div className="relative">
                    <CatalogImage
                      src={getProductImage(pkg, 'package')}
                      alt={pkg.title}
                      className="h-48 w-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span className="absolute left-3 top-3 rounded-md bg-tobaTeal px-2.5 py-1 text-[10px] font-bold text-white uppercase">
                      {pkg.type || pkg.package_type || 'Paket Hemat'}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-semibold text-tobaTeal uppercase tracking-wider">
                        {pkg.duration || pkg.duration_label}
                      </span>
                      <h3 className="font-heading text-base font-extrabold text-charcoalToba mt-1 group-hover:text-ulosRed transition">
                        {pkg.title}
                      </h3>
                      {Array.isArray(pkg.highlights) && pkg.highlights.length > 0 ? (
                        <ul className="mt-3 space-y-1 text-xs text-gray-600">
                          {pkg.highlights.slice(0, 3).map((hl) => (
                            <li key={hl}>• {hl}</li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                    <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-[11px] text-gray-500">Mulai dari</span>
                      <span className="font-heading font-extrabold text-ulosRed">
                        {formatRupiah(pkg.price || pkg.price_per_person)}{' '}
                        <span className="text-xs font-normal text-gray-500">/ orang</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="paket-komplit" className="home-section scroll-mt-24">
            <SectionHeading
              eyebrow="PAKET KOMPLIT"
              title="Pengalaman Lengkap, Tanpa Repot"
              description="Termasuk hotel resor, kapal privat, dan pemandu lokal."
              to="/paket"
              action="Semua Paket Komplit"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {completePackages.map((pkg) => (
                <div
                  key={pkg.id}
                  onClick={() => setDetailModal({ item: pkg, kind: 'package' })}
                  className="group cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-md flex flex-col sm:flex-row justify-between"
                >
                  <div className="relative sm:w-1/2 h-52 sm:h-auto">
                    <CatalogImage
                      src={getProductImage(pkg, 'package')}
                      alt={pkg.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span className="absolute left-3 top-3 rounded-md bg-ulosRed px-2.5 py-1 text-[10px] font-bold text-white uppercase">
                      {pkg.type || pkg.package_type || 'Paket Komplit'}
                    </span>
                  </div>
                  <div className="p-5 sm:w-1/2 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-semibold text-tobaTeal uppercase tracking-wider">
                        {pkg.duration || pkg.duration_label}
                      </span>
                      <h3 className="font-heading text-base font-extrabold text-charcoalToba mt-1 group-hover:text-ulosRed transition">
                        {pkg.title}
                      </h3>
                      {Array.isArray(pkg.highlights) && (
                        <ul className="mt-2 space-y-1 text-xs text-gray-600">
                          {pkg.highlights.map((hl) => (
                            <li key={hl}>• {hl}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-[11px] text-gray-500">Estimasi</span>
                      <span className="font-heading font-extrabold text-ulosRed">
                        {formatRupiah(pkg.price || pkg.price_per_person)} <span className="text-xs font-normal text-gray-500">/orang</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Culinary Spotlight */}
        <section id="kuliner" className="home-section scroll-mt-24">
          <SectionHeading
            eyebrow="KULINER LOKAL"
            title="Tempat Makan Favorit"
            description="Klik kartu untuk rincian jam, lokasi & reservasi."
            to="/kuliner"
            action="Direktori kuliner"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {culinaries.slice(0, 4).map((item) => (
              <div
                key={item.id}
                onClick={() => setDetailModal({ item, kind: 'culinary' })}
                className="group cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="relative">
                    <CatalogImage
                      src={getProductImage(item, 'culinary')}
                      alt={item.name}
                      className="h-48 w-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-deepMaroon/90 px-2.5 py-1 text-[10px] font-semibold text-white">
                      {item.categoryLabel || item.specialty || 'Kuliner'}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-heading text-base font-extrabold text-charcoalToba group-hover:text-ulosRed transition">
                      {item.name || item.spot_name}
                    </h3>
                    <p className="mt-1 flex items-start gap-1.5 text-xs text-gray-500 line-clamp-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ulosRed" />
                      <span>{item.address || item.location || 'Parapat'}</span>
                    </p>
                  </div>
                </div>
                <div className="border-t border-gray-100 px-4 py-3 text-xs flex items-center justify-between text-gray-600">
                  <span>Kisaran harga</span>
                  <span className="font-bold text-ulosRed">
                    {item.priceRange || formatRupiah(item.price_estimate)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tourism Map Section */}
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

        {/* Custom Itinerary Banner */}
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

        {/* Batak Culture Banner */}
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
                  <button
                    key={destination.id}
                    onClick={() => setDetailModal({ item: destination, kind: 'destination' })}
                    className="rounded-full border border-gray-200 px-3.5 py-2 text-xs font-semibold text-charcoalToba hover:border-ulosRed transition"
                  >
                    {destination.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Features / Why ParapatGo */}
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

      {/* Product Detail Modal */}
      {detailModal && (
        <ProductDetailModal
          item={detailModal.item}
          kind={detailModal.kind}
          onClose={() => setDetailModal(null)}
          onOpenBooking={(itemToBook, kindToBook) => {
            setBookingDialog({ item: itemToBook, kind: kindToBook })
          }}
        />
      )}

      {/* Booking Dialog */}
      {bookingDialog && (
        <BookingRequestDialog
          item={bookingDialog.item}
          kind={bookingDialog.kind}
          onClose={() => setBookingDialog(null)}
        />
      )}
    </div>
  )
}
