import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { getProductImage } from '../data/catalogData'
import {
  Anchor,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Heart,
  Info,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  Star,
  Users,
  Utensils,
  X,
  XCircle,
} from 'lucide-react'

function localDate(offset = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`
}

const formatRupiah = (amount) => {
  if (amount === null || amount === undefined || String(amount).trim() === '') {
    return 'Hubungi mitra'
  }
  const value = Number(amount)
  if (!Number.isFinite(value)) return 'Hubungi mitra'
  if (value === 0) return 'Gratis'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function ProductDetailModal({ item, kind, onClose, onOpenBooking }) {
  const navigate = useNavigate()
  const [isFavorited, setIsFavorited] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState(0)
  const [startDate, setStartDate] = useState(localDate())
  const [endDate, setEndDate] = useState(localDate(1))
  const [paxCount, setPaxCount] = useState(2)
  const [roomCount, setRoomCount] = useState(1)

  if (!item) return null

  const includedItems = Array.isArray(item.included) ? item.included : item.included_items
  const excludedItems = Array.isArray(item.excluded) ? item.excluded : item.excluded_items

  // Normalize image URL
  const imageUrl =
    getProductImage(item, kind) ||
    'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80'

  // Map fields depending on kind / item shape
  const name = item.name || item.title || item.spot_name || 'Layanan ParapatGo'
  const locationText =
    item.address ||
    item.location_label ||
    item.location ||
    item.area_label ||
    item.area ||
    item.departure_port ||
    'Parapat, Danau Toba'

  const mapQuery = encodeURIComponent(`${name} ${locationText}`)
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`

  function handleActionClick() {
    if (kind === 'destination') {
      onClose()
      navigate('/itinerary', {
        state: { itineraryItem: { type: 'destination', itemId: String(item.id) } },
      })
      return
    }

    if (onOpenBooking) {
      onClose()
      onOpenBooking(item, kind, {
        startDate,
        endDate,
        paxCount,
        roomCount,
        selectedRoom,
      })
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 backdrop-blur-xs p-4 sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        className="relative my-auto flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl transition-all"
      >
        {/* Pinned Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup deskripsi produk"
          className="absolute right-3.5 top-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/80 active:scale-95"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Hero Image Header */}
        <div className="relative h-48 sm:h-60 w-full shrink-0 overflow-hidden bg-charcoalToba">
          <img
            src={imageUrl}
            alt={name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-5 sm:p-6 text-white">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="rounded-full bg-ulosRed px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm">
                {kind === 'hotel'
                  ? item.area_tag || item.area || 'Hotel'
                  : kind === 'destination'
                    ? item.category || 'Destinasi'
                    : kind === 'culinary'
                      ? item.categoryLabel || item.specialty || 'Kuliner'
                      : kind === 'boat'
                        ? item.boat_type || 'Sewa Kapal'
                        : item.tier_badge || item.package_type || 'Paket Wisata'}
              </span>

              {item.duration_label || item.duration ? (
                <span className="rounded-full bg-tobaTeal px-3 py-1 text-[11px] font-bold text-white">
                  {item.duration_label || item.duration}
                </span>
              ) : null}

              {item.is_halal ? (
                <span className="rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Halal
                </span>
              ) : null}

              {item.verified !== undefined ? (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    item.verified
                      ? 'bg-emerald-500/90 text-white'
                      : 'bg-amber-400 text-charcoalToba'
                  }`}
                >
                  {item.verified ? '✓ Terverifikasi' : 'Perlu verifikasi'}
                </span>
              ) : null}
            </div>

            <h1 id="product-modal-title" className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
              {name}
            </h1>

            {locationText && (
              <p className="mt-1 flex items-center gap-1.5 text-xs sm:text-sm text-gray-200">
                <MapPin className="h-4 w-4 shrink-0 text-goldToba" />
                <span className="line-clamp-1">{locationText}</span>
              </p>
            )}
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Quick Info Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-warmGray border border-gray-200/80 text-xs">
            <div>
              <span className="block text-gray-400 font-medium">Kategori</span>
              <span className="font-bold text-charcoalToba capitalize">{kind}</span>
            </div>
            <div>
              <span className="block text-gray-400 font-medium">
                {kind === 'hotel'
                  ? 'Tarif Mulai'
                  : kind === 'destination'
                    ? 'Harga Tiket'
                    : kind === 'boat'
                      ? 'Tarif Trip'
                      : kind === 'culinary'
                        ? 'Kisaran Harga'
                        : 'Harga Paket'}
              </span>
              <span className="font-heading font-extrabold text-ulosRed text-sm sm:text-base">
                {formatRupiah(
                  item.priceMin ??
                    item.price_per_night ??
                  item.price_min ??
                    item.ticketPrice ??
                    item.ticket_price ??
                    item.price_per_trip ??
                    item.price ??
                    item.price_estimate ??
                    item.price_per_person
                )}
              </span>
            </div>

            {item.hours || item.opening_hours || item.operating_hours ? (
              <div>
                <span className="block text-gray-400 font-medium">Jam Buka</span>
                <span className="font-semibold text-charcoalToba truncate block">
                  {item.hours || item.opening_hours || item.operating_hours}
                </span>
              </div>
            ) : item.capacity ? (
              <div>
                <span className="block text-gray-400 font-medium">Kapasitas</span>
                <span className="font-semibold text-charcoalToba">
                  Maks. {item.capacity}
                </span>
              </div>
            ) : (
              <div>
                <span className="block text-gray-400 font-medium">Status</span>
                <span className="font-semibold text-emerald-700">Tersedia</span>
              </div>
            )}

            <div>
              <span className="block text-gray-400 font-medium">Kontak / Pengelola</span>
              <span className="font-semibold text-charcoalToba truncate block">
                {item.phone || item.contact || item.pic || item.operator || 'Mitra ParapatGo'}
              </span>
            </div>
          </div>

          {/* Description Section */}
          {(item.desc || item.description) && (
            <div>
              <h3 className="font-heading text-sm font-extrabold text-charcoalToba mb-2 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-tobaTeal" /> Deskripsi Lengkap
              </h3>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed bg-white border border-gray-100 rounded-xl p-4">
                {item.desc || item.description}
              </p>
            </div>
          )}

          {/* Hotel Specific: Rooms & Facilities */}
          {kind === 'hotel' && (
            <div className="space-y-4">
              {Array.isArray(item.facilities) && item.facilities.length > 0 && (
                <div>
                  <h3 className="font-heading text-sm font-extrabold text-charcoalToba mb-2">
                    Fasilitas Properti
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {item.facilities.map((fac) => (
                      <span
                        key={fac}
                        className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-tobaTeal border border-teal-100"
                      >
                        ✓ {fac}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(item.rooms) && item.rooms.length > 0 && (
                <div>
                  <h3 className="font-heading text-sm font-extrabold text-charcoalToba mb-2">
                    Pilihan Tipe Kamar
                  </h3>
                  <div className="space-y-2.5">
                    {item.rooms.map((room, idx) => (
                      <div
                        key={room.name || idx}
                        onClick={() => setSelectedRoom(idx)}
                        className={`cursor-pointer rounded-xl border p-4 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          selectedRoom === idx
                            ? 'border-ulosRed bg-rose-50/50 shadow-xs'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-sm text-charcoalToba">
                            {room.name}
                          </div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            {room.range || `Estimasi ${formatRupiah(room.price)}/malam`}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-heading font-extrabold text-ulosRed text-base">
                            {formatRupiah(room.price)}
                          </span>
                          <span className="text-xs text-gray-500 block">/malam</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Destination Specific: Activities & Facilities */}
          {kind === 'destination' && (
            <div className="space-y-4">
              {Array.isArray(item.activities) && item.activities.length > 0 && (
                <div>
                  <h3 className="font-heading text-sm font-extrabold text-charcoalToba mb-2">
                    Aktivitas Wisata
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {item.activities.map((act) => (
                      <span
                        key={act}
                        className="rounded-full bg-creamToba px-3 py-1 text-xs font-semibold text-deepMaroon border border-goldToba/40"
                      >
                        • {act}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(item.facilities) && item.facilities.length > 0 && (
                <div>
                  <h3 className="font-heading text-sm font-extrabold text-charcoalToba mb-2">
                    Fasilitas di Lokasi
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-700 bg-warmGray/60 rounded-xl p-4">
                    {item.facilities.map((fac) => (
                      <div key={fac} className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-tobaTeal shrink-0" />
                        <span>{fac}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Culinary Specific: Services & Tags */}
          {kind === 'culinary' && (
            <div className="space-y-3">
              {item.services && (
                <div className="text-xs text-gray-700 bg-warmGray/80 rounded-xl p-3">
                  <strong className="block text-charcoalToba mb-0.5">Layanan & Suasana:</strong>
                  <span>{item.services}</span>
                </div>
              )}

              {Array.isArray(item.tags) && item.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-ulosRed border border-rose-100"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Package Specific: Highlights, Includes, Excludes, Schedule */}
          {kind === 'package' && (
            <div className="space-y-4">
              {Array.isArray(item.highlights) && item.highlights.length > 0 && (
                <div>
                  <h3 className="font-heading text-sm font-extrabold text-charcoalToba mb-2">
                    Keunggulan Paket
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-700">
                    {item.highlights.map((hl) => (
                      <li key={hl} className="flex items-start gap-2 bg-creamToba/50 p-2.5 rounded-lg border border-goldToba/30">
                        <Star className="w-4 h-4 text-goldToba fill-goldToba shrink-0 mt-0.5" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Array.isArray(includedItems) && includedItems.length > 0 && (
                  <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
                    <h4 className="font-bold text-xs text-emerald-800 mb-2 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Sudah Termasuk:
                    </h4>
                    <ul className="space-y-1.5 text-xs text-gray-700">
                      {includedItems.map((inc) => (
                        <li key={inc}>✓ {inc}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {Array.isArray(excludedItems) && excludedItems.length > 0 && (
                  <div className="bg-rose-50/50 p-4 rounded-xl border border-rose-100">
                    <h4 className="font-bold text-xs text-ulosRed mb-2 flex items-center gap-1">
                      <XCircle className="w-4 h-4" /> Tidak Termasuk:
                    </h4>
                    <ul className="space-y-1.5 text-xs text-gray-700">
                      {excludedItems.map((exc) => (
                        <li key={exc}>• {exc}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {Array.isArray(item.schedule) && item.schedule.length > 0 && (
                <div>
                  <h3 className="font-heading text-sm font-extrabold text-charcoalToba mb-2">
                    Rencana Perjalanan (Itinerary)
                  </h3>
                  <div className="space-y-2 text-xs text-gray-700">
                    {item.schedule.map((sch, i) => (
                      <div key={i} className="p-3 rounded-lg bg-warmGray border border-gray-200/70">
                        {sch}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Boat Specific: Route & Details */}
          {kind === 'boat' && (
            <div className="space-y-3">
              {item.route && (
                <div className="bg-sky-50 border border-sky-100 p-3.5 rounded-xl text-xs text-lakeBlue font-semibold">
                  ⚓ Rute: {item.route}
                </div>
              )}
            </div>
          )}

          {/* Reference Price Disclaimer */}
          <div className="rounded-xl border border-goldToba/40 bg-creamToba px-4 py-3 text-xs text-deepMaroon">
            Harga bersifat <strong>indikatif (referensi)</strong>, bukan tarif pasti atau ketersediaan langsung. Ketersediaan dan tarif final dikonfirmasi langsung oleh mitra.
          </div>
        </div>

        {/* Pinned Action Footer Buttons */}
        <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-gray-200 bg-white px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-charcoalToba hover:bg-gray-50 hover:border-tobaTeal transition"
            >
              <MapPin className="w-4 h-4 text-ulosRed" />
              Google Maps
            </a>

            <button
              type="button"
              onClick={() => setIsFavorited((prev) => !prev)}
              className={`inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-bold transition ${
                isFavorited
                  ? 'border-ulosRed bg-rose-50 text-ulosRed'
                  : 'border-gray-200 bg-white text-charcoalToba hover:bg-gray-50'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorited ? 'fill-ulosRed text-ulosRed' : ''}`} />
              {isFavorited ? 'Tersimpan' : 'Favorit'}
            </button>
          </div>

          <button
            type="button"
            onClick={handleActionClick}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-ulosRed hover:bg-deepMaroon text-white font-bold text-sm transition shadow-sm active:scale-[0.99]"
          >
            {kind === 'destination' ? (
              <>
                <Plus className="w-4 h-4" />
                Tambah ke Custom Itinerary
              </>
            ) : (
              <>
                {kind === 'hotel'
                  ? 'Pesan / Minta Kamar Ini'
                  : kind === 'culinary'
                    ? 'Reservasi Meja Restoran'
                    : kind === 'boat'
                      ? 'Pesan Kapal Wisata Ini'
                      : 'Pesan Paket Wisata Ini'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
