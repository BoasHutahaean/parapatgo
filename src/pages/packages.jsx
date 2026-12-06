import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { api } from '../lib/api'
import { getProductImage, PACKAGES as FALLBACK_PACKAGES } from '../data/catalogData'
import BookingRequestDialog from '../components/BookingRequestDialog'
import ProductDetailModal from '../components/ProductDetailModal'

const formatRupiah = (amount) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0))

export default function Packages() {
  const [packages, setPackages] = useState(FALLBACK_PACKAGES)
  const [loading, setLoading] = useState(true)
  const [filterType, setFilterType] = useState('all')
  const [participants, setParticipants] = useState(2)
  const [bookingPackage, setBookingPackage] = useState(null)
  const [detailPackage, setDetailPackage] = useState(null)

  useEffect(() => {
    async function fetchPackages() {
      setLoading(true)
      try {
        const result = await api.catalog.list('tour_packages')
        if (result && result.length > 0) {
          setPackages(result)
        }
      } catch (error) {
        console.warn('Menggunakan data paket wisata lokal:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchPackages()
  }, [])

  const filteredPackages = useMemo(() => {
    if (filterType === 'all') return packages
    return packages.filter((item) =>
      `${item.type || item.package_type || ''} ${item.tier_badge || ''}`
        .toLowerCase()
        .includes(filterType)
    )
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
            Klik kartu paket wisata untuk deskripsi lengkap, fasilitas, & itinerary perjalanan.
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

        {filteredPackages.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
            Belum ada paket pada kategori ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPackages.map((pkg) => {
              const pricePerPerson = Number(pkg.price || pkg.price_per_person || 0)
              const subtotal = pricePerPerson * safeParticipants
              return (
                <div
                  key={pkg.id}
                  onClick={() => setDetailPackage(pkg)}
                  className="cursor-pointer bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative h-48 w-full overflow-hidden">
                      <img
                        src={getProductImage(pkg, 'package')}
                        alt={pkg.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute left-3 top-3 rounded-md bg-creamToba px-2.5 py-1 text-[10px] font-bold text-deepMaroon uppercase">
                        {pkg.type || pkg.tier_badge || pkg.package_type || 'Paket Wisata'}
                      </span>
                    </div>

                    <div className="p-5">
                      <div className="flex items-center gap-2">
                        {pkg.duration_label || pkg.duration ? (
                          <span className="text-xs font-semibold text-tobaTeal">
                            {pkg.duration_label || pkg.duration}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="font-heading text-lg font-extrabold text-charcoalToba mt-1 group-hover:text-ulosRed transition">
                        {pkg.title}
                      </h3>

                      {pkg.highlights?.length > 0 && (
                        <p className="mt-2 text-xs text-gray-600">
                          {pkg.highlights.join(' · ')}
                        </p>
                      )}

                      {pkg.included?.length > 0 ? (
                        <div className="mt-3">
                          <p className="text-[11px] font-semibold text-gray-600">Termasuk:</p>
                          <ul className="mt-1 space-y-1">
                            {pkg.included.slice(0, 3).map((inc) => (
                              <li key={inc} className="text-xs text-gray-600 flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-tobaTeal shrink-0" />
                                <span>{inc}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="px-5 py-4 bg-warmGray border-t border-gray-200/70">
                    <span className="text-[11px] text-gray-500 block">
                      {formatRupiah(pricePerPerson)} / orang
                    </span>
                    <span className="font-heading font-extrabold text-base text-ulosRed">
                      Total {safeParticipants} orang: {formatRupiah(subtotal)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setDetailPackage(pkg)
                      }}
                      className="mt-3 w-full rounded-lg bg-ulosRed px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-deepMaroon"
                    >
                      Lihat Deskripsi & Rincian Paket
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      {detailPackage && (
        <ProductDetailModal
          item={detailPackage}
          kind="package"
          onClose={() => setDetailPackage(null)}
          onOpenBooking={(pkgToBook) => {
            setBookingPackage(pkgToBook)
          }}
        />
      )}

      {/* Booking Dialog */}
      {bookingPackage && (
        <BookingRequestDialog
          item={bookingPackage}
          kind="package"
          onClose={() => setBookingPackage(null)}
        />
      )}
    </div>
  )
}
