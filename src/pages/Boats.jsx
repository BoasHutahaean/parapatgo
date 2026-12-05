import { useEffect, useMemo, useState } from 'react'
import { Anchor, Compass, LifeBuoy, Users } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

const formatRupiah = (amount) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0))

export default function Boats() {
  const [boats, setBoats] = useState([])
  const [loading, setLoading] = useState(true)
  const [boatType, setBoatType] = useState('all')
  const [port, setPort] = useState('all')
  const [minCapacity, setMinCapacity] = useState(1)
  const [tripCount, setTripCount] = useState(1)

  useEffect(() => {
    async function fetchBoats() {
      setLoading(true)
      const { data, error } = await supabase
        .from('boats')
        .select('*')
        .order('id', { ascending: true })

      if (!error && data) {
        setBoats(data)
      }
      setLoading(false)
    }
    fetchBoats()
  }, [])

  const filteredBoats = useMemo(() => {
    const reqCap = Math.max(1, Number(minCapacity) || 1)
    return boats.filter((boat) => {
      const matchesType = boatType === 'all' || boat.boat_type === boatType
      const matchesPort = port === 'all' || boat.departure_port === port
      const matchesCap = Number(boat.capacity || 0) >= reqCap
      return matchesType && matchesPort && matchesCap
    })
  }, [boats, boatType, port, minCapacity])

  const safeTrips = Math.max(1, Number(tripCount) || 1)

  return (
    <div>
      {/* Header */}
      <div className="bg-lakeBlue text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-[11px] font-bold tracking-widest uppercase text-goldToba">
            SEWA KAPAL & TRANSPORTASI DANAU
          </span>
          <h1 className="font-heading text-3xl font-extrabold mt-1">
            Sewa Kapal di Sekitar Parapat
          </h1>
          <p className="text-sm text-teal-100 mt-1">
            Pilih kapal wisata atau charter sesuai jumlah penumpang dan titik keberangkatan. Jadwal & kondisi cuaca dikonfirmasi operator.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Bar */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-xs font-bold text-charcoalToba mb-1">Jenis Kapal</label>
            <select
              value={boatType}
              onChange={(e) => setBoatType(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="all">Semua jenis</option>
              <option value="Kapal Wisata Danau">Kapal Wisata Danau</option>
              <option value="Speedboat">Speedboat</option>
              <option value="Ferry / Charter">Ferry / Charter</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoalToba mb-1">Pelabuhan / Titik Naik</label>
            <select
              value={port}
              onChange={(e) => setPort(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="all">Semua pelabuhan</option>
              <option value="Pelabuhan Tiga Raja">Pelabuhan Tiga Raja</option>
              <option value="Pelabuhan Ajibata">Pelabuhan Ajibata</option>
              <option value="Pantai Bebas">Pantai Bebas</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoalToba mb-1">Minimal Kapasitas (Orang)</label>
            <input
              type="number"
              min="1"
              value={minCapacity}
              onChange={(e) => setMinCapacity(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-warmGray"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoalToba mb-1">Jumlah Trip / Charter</label>
            <input
              type="number"
              min="1"
              value={tripCount}
              onChange={(e) => setTripCount(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-warmGray"
            />
          </div>
        </div>

        <div className="bg-creamToba border border-goldToba/50 rounded-lg px-4 py-2.5 text-xs text-deepMaroon mb-6 flex items-center gap-2">
          <LifeBuoy className="w-4 h-4 shrink-0" />
          <span>
            Tarif sewa bersifat <strong>indikatif per trip/charter</strong> dan dapat menyesuaikan rute serta kondisi cuaca di Danau Toba.
          </span>
        </div>

        {/* Boat Grid */}
        {loading ? (
          <p className="text-sm text-gray-500">Memuat daftar kapal...</p>
        ) : filteredBoats.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
            Tidak ada kapal yang sesuai dengan filter saat ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredBoats.map((boat) => {
              const totalEstimate = Number(boat.price_per_trip || 0) * safeTrips
              return (
                <div
                  key={boat.id}
                  className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <img
                      src={
                        boat.image_url ||
                        'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1000&q=80'
                      }
                      alt={boat.name}
                      className="w-full h-44 object-cover"
                    />
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-tobaTeal">
                          {boat.boat_type}
                        </span>
                        {boat.duration_label && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-warmGray text-gray-700">
                            {boat.duration_label}
                          </span>
                        )}
                      </div>

                      <h3 className="font-bold text-base text-charcoalToba mt-1">
                        {boat.name}
                      </h3>

                      <div className="mt-2 space-y-1 text-xs text-gray-600">
                        <div className="flex items-center gap-1.5">
                          <Anchor className="w-3.5 h-3.5 text-lakeBlue shrink-0" />
                          <span>{boat.departure_port}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-ulosRed shrink-0" />
                          <span>Kapasitas maksimal {boat.capacity} orang</span>
                        </div>
                      </div>

                      <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                        {boat.description}
                      </p>

                      <div className="flex flex-wrap gap-1 mt-3">
                        {(boat.facilities || []).map((fac) => (
                          <span
                            key={fac}
                            className="text-[10px] px-2 py-0.5 rounded bg-warmGray text-gray-600"
                          >
                            {fac}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-4 py-3.5 bg-warmGray border-t border-gray-200/70">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500 flex items-center gap-1">
                        <Compass className="w-3.5 h-3.5 text-tobaTeal" />
                        {formatRupiah(boat.price_per_trip)} / trip
                      </span>
                      <span className="font-heading font-extrabold text-sm text-ulosRed">
                        {formatRupiah(totalEstimate)}
                      </span>
                    </div>
                    {safeTrips > 1 && (
                      <p className="text-[11px] text-gray-500 mt-1 text-right">
                        Estimasi untuk {safeTrips} trip
                      </p>
                    )}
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