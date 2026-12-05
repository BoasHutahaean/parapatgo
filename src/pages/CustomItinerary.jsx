import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, MapPin, Sparkles } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

const formatRupiah = (amount) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0))

export default function CustomItinerary() {
  const [hotels, setHotels] = useState([])
  const [destinations, setDestinations] = useState([])
  const [culinaries, setCulinaries] = useState([])
  const [loading, setLoading] = useState(true)

  const [days, setDays] = useState(2)
  const [selectedHotelId, setSelectedHotelId] = useState('')
  const [selectedDestIds, setSelectedDestIds] = useState([])
  const [selectedKulIds, setSelectedKulIds] = useState([])

  useEffect(() => {
    async function loadOptions() {
      setLoading(true)
      const [hRes, dRes, cRes] = await Promise.all([
        supabase.from('hotels').select('*').order('id', { ascending: true }),
        supabase.from('destinations').select('*').order('id', { ascending: true }),
        supabase.from('culinaries').select('*').order('id', { ascending: true }),
      ])

      setHotels(hRes.data || [])
      setDestinations(dRes.data || [])
      setCulinaries(cRes.data || [])
      if (hRes.data && hRes.data.length > 0) {
        setSelectedHotelId(String(hRes.data[0].id))
      }
      setLoading(false)
    }
    loadOptions()
  }, [])

  function toggleId(id, currentList, setter) {
    const strId = String(id)
    setter(
      currentList.includes(strId)
        ? currentList.filter((item) => item !== strId)
        : [...currentList, strId]
    )
  }

  const summary = useMemo(() => {
    const safeDays = Math.max(1, Number(days) || 1)
    const nights = Math.max(1, safeDays - 1)
    const hotel = hotels.find((h) => String(h.id) === String(selectedHotelId))
    const chosenDests = destinations.filter((d) => selectedDestIds.includes(String(d.id)))
    const chosenKuls = culinaries.filter((c) => selectedKulIds.includes(String(c.id)))

    const hotelCost = hotel ? Number(hotel.price_per_night || 0) * nights : 0
    const destCost = chosenDests.reduce((acc, d) => acc + Number(d.ticket_price || 0), 0)
    // Estimasi referensi kuliner lokal jika dipilih
    const kulCost = chosenKuls.length * 40000

    return {
      safeDays,
      nights,
      hotel,
      chosenDests,
      chosenKuls,
      hotelCost,
      destCost,
      kulCost,
      total: hotelCost + destCost + kulCost,
    }
  }, [days, hotels, destinations, culinaries, selectedHotelId, selectedDestIds, selectedKulIds])

  return (
    <div>
      <div className="bg-lakeBlue text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-[11px] font-bold tracking-widest uppercase text-goldToba">
            CUSTOM ITINERARY
          </span>
          <h1 className="font-heading text-3xl font-extrabold mt-1">
            Susun Rencana Perjalanan Parapat
          </h1>
          <p className="text-sm text-teal-100 mt-1">
            Pilih durasi hari, penginapan, destinasi, dan tempat makan — estimasi biaya dihitung otomatis.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-sm text-gray-500">
          Memuat opsi itinerary...
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Builder Column */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white p-5 rounded-xl border border-gray-200">
              <label htmlFor="itin-days" className="flex items-center gap-2 text-sm font-bold text-charcoalToba mb-2">
                <CalendarDays className="w-4 h-4 text-ulosRed" />
                <span>Durasi Perjalanan (Hari)</span>
              </label>
              <input
                id="itin-days"
                type="number"
                min="1"
                max="14"
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className="w-32 border border-gray-200 rounded-lg px-3 py-2 text-sm font-semibold bg-warmGray"
              />
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-200">
              <h2 className="text-sm font-bold text-charcoalToba mb-3">1. Pilih Hotel / Penginapan</h2>
              <select
                value={selectedHotelId}
                onChange={(e) => setSelectedHotelId(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white"
              >
                <option value="">-- Tanpa hotel --</option>
                {hotels.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.area}) — {formatRupiah(h.price_per_night)}/malam
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-200">
              <h2 className="text-sm font-bold text-charcoalToba mb-3">2. Pilih Destinasi Wisata</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {destinations.map((d) => {
                  const checked = selectedDestIds.includes(String(d.id))
                  return (
                    <label
                      key={d.id}
                      className={`p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 text-xs transition ${
                        checked
                          ? 'border-tobaTeal bg-tobaTeal/5'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleId(d.id, selectedDestIds, setSelectedDestIds)}
                        className="mt-0.5"
                      />
                      <div>
                        <div className="font-bold text-charcoalToba">{d.name}</div>
                        <div className="text-gray-500 mt-0.5">
                          {d.category} • Tiket: {formatRupiah(d.ticket_price)}
                        </div>
                      </div>
                    </label>
                  )
                })}
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-200">
              <h2 className="text-sm font-bold text-charcoalToba mb-3">3. Pilih Kuliner Lokal</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {culinaries.map((c) => {
                  const checked = selectedKulIds.includes(String(c.id))
                  return (
                    <label
                      key={c.id}
                      className={`p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 text-xs transition ${
                        checked
                          ? 'border-ulosRed bg-ulosRed/5'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleId(c.id, selectedKulIds, setSelectedKulIds)}
                        className="mt-0.5"
                      />
                      <div>
                        <div className="font-bold text-charcoalToba">{c.name}</div>
                        <div className="text-gray-500 mt-0.5">
                          {c.specialty} • {c.price_range}
                        </div>
                      </div>
                    </label>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Summary Card */}
          <aside className="lg:col-span-4">
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm sticky top-20 space-y-4">
              <div className="flex items-center gap-2 text-ulosRed font-bold text-xs uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>Ringkasan & Estimasi Biaya</span>
              </div>

              <div className="text-xs text-gray-600 space-y-2 border-b border-gray-100 pb-4">
                <div className="flex items-center gap-1.5 font-semibold text-charcoalToba">
                  <MapPin className="w-3.5 h-3.5 text-tobaTeal" />
                  <span>
                    Rencana {summary.safeDays} Hari ({summary.nights} Malam)
                  </span>
                </div>
                <p>
                  <strong>Hotel:</strong>{' '}
                  {summary.hotel ? `${summary.hotel.name} (${summary.nights} malam)` : 'Belum dipilih'}
                </p>
                <p>
                  <strong>Destinasi:</strong>{' '}
                  {summary.chosenDests.length > 0
                    ? summary.chosenDests.map((d) => d.name).join(', ')
                    : 'Belum dipilih'}
                </p>
                <p>
                  <strong>Kuliner:</strong>{' '}
                  {summary.chosenKuls.length > 0
                    ? summary.chosenKuls.map((c) => c.name).join(', ')
                    : 'Belum dipilih'}
                </p>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Estimasi Hotel</span>
                  <span>{formatRupiah(summary.hotelCost)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Estimasi Tiket Destinasi</span>
                  <span>{formatRupiah(summary.destCost)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Estimasi Kuliner (ref.)</span>
                  <span>{formatRupiah(summary.kulCost)}</span>
                </div>
                <div className="pt-3 border-t border-gray-200 flex justify-between items-baseline">
                  <span className="font-bold text-sm text-charcoalToba">Total Estimasi</span>
                  <span className="font-heading font-extrabold text-lg text-ulosRed">
                    {formatRupiah(summary.total)}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}