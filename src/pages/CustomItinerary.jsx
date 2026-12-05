import { useEffect, useMemo, useState } from 'react'
import { Bookmark, Plus, Trash2 } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

const STORAGE_KEY = 'parapatgo-itinerary-drafts'
const CULINARY_PRICE_PER_PERSON = 50000
const ACTIVITY_TYPES = [
  { value: 'destination', label: 'Destinasi' },
  { value: 'hotel', label: 'Hotel' },
  { value: 'boat', label: 'Kapal' },
  { value: 'culinary', label: 'Kuliner' },
]

const formatRupiah = (amount) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0))

function getToday() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`
}

function getDateForOffset(startDate, offset) {
  if (!startDate) return ''
  const date = new Date(`${startDate}T00:00:00`)
  date.setDate(date.getDate() + offset)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function readSavedItineraries() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (!saved) return { itineraries: [], error: '' }

    const parsed = JSON.parse(saved)
    const valid = Array.isArray(parsed) && parsed.every((itinerary) => (
      itinerary &&
      typeof itinerary.id === 'string' &&
      typeof itinerary.title === 'string' &&
      typeof itinerary.startDate === 'string' &&
      Number.isFinite(itinerary.people) &&
      Number.isFinite(itinerary.total) &&
      Array.isArray(itinerary.days) &&
      itinerary.days.length > 0 &&
      itinerary.days.every((day) => (
        day && typeof day.id === 'string' && Number.isFinite(day.offset)
      )) &&
      Array.isArray(itinerary.activities) &&
      itinerary.activities.every((activity) => (
        activity &&
        typeof activity.id === 'string' &&
        typeof activity.dayId === 'string' &&
        ACTIVITY_TYPES.some((type) => type.value === activity.type) &&
        typeof activity.itemId === 'string' &&
        typeof activity.time === 'string'
      ))
    ))

    if (!valid) throw new Error('Format draft itinerary tidak valid.')
    return { itineraries: parsed, error: '' }
  } catch (error) {
    return {
      itineraries: [],
      error:
        error instanceof Error
          ? `Draft tersimpan tidak dapat dibaca: ${error.message}`
          : 'Draft tersimpan tidak dapat dibaca.',
    }
  }
}

function getActivityChoice(activity, catalogs) {
  const catalogByType = {
    hotel: catalogs.hotels,
    destination: catalogs.destinations,
    boat: catalogs.boats,
    culinary: catalogs.culinaries,
  }
  const item = catalogByType[activity.type]?.find(
    (catalogItem) => String(catalogItem.id) === activity.itemId
  )
  if (!item) return null

  if (activity.type === 'hotel') {
    return { name: item.name, detail: item.area || 'Parapat', price: Number(item.price_per_night || 0) }
  }
  if (activity.type === 'destination') {
    return {
      name: item.name,
      detail: item.category || 'Destinasi',
      price: Number(item.ticket_price || 0),
    }
  }
  if (activity.type === 'boat') {
    return {
      name: item.name,
      detail: item.boat_type || 'Kapal',
      price: Number(item.price_per_trip || 0),
    }
  }
  return {
    name: item.name,
    detail: item.specialty || 'Kuliner lokal',
    price: CULINARY_PRICE_PER_PERSON,
  }
}

export default function CustomItinerary() {
  const location = useLocation()
  const navigate = useNavigate()
  const initialBoatBooking = location.state?.boatBooking
  const initialBoatId = initialBoatBooking?.boatId
    ? String(initialBoatBooking.boatId)
    : ''
  const initialBookingDate =
    typeof initialBoatBooking?.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(initialBoatBooking.date)
      ? initialBoatBooking.date
      : getToday()
  const initialBookingPassengers = Number(initialBoatBooking?.passengers)
  const [hotels, setHotels] = useState([])
  const [destinations, setDestinations] = useState([])
  const [culinaries, setCulinaries] = useState([])
  const [boats, setBoats] = useState([])
  const [loading, setLoading] = useState(true)
  const [catalogError, setCatalogError] = useState('')

  const [title, setTitle] = useState('Liburan Toba Saya')
  const [startDate, setStartDate] = useState(initialBookingDate)
  const [people, setPeople] = useState(
    Number.isFinite(initialBookingPassengers) && initialBookingPassengers >= 1
      ? initialBookingPassengers
      : 2
  )
  const [days, setDays] = useState([
    { id: 'day-1', offset: 0 },
    { id: 'day-2', offset: 1 },
  ])
  const [activities, setActivities] = useState(() =>
    initialBoatId
      ? [
          {
            id: createId(),
            dayId: 'day-1',
            type: 'boat',
            itemId: initialBoatId,
            time: '09:00',
          },
        ]
      : []
  )
  const [activityDayId, setActivityDayId] = useState('day-1')
  const [activityType, setActivityType] = useState(initialBoatId ? 'boat' : 'destination')
  const [activityItemId, setActivityItemId] = useState(initialBoatId)
  const [activityTime, setActivityTime] = useState('09:00')
  const [activityError, setActivityError] = useState('')
  const [initialSaved] = useState(readSavedItineraries)
  const [savedItineraries, setSavedItineraries] = useState(initialSaved.itineraries)
  const [storageError, setStorageError] = useState(initialSaved.error)
  const [feedback, setFeedback] = useState(
    initialBoatId ? 'Kapal ditambahkan ke itinerary. Ketersediaan dan harga final perlu dikonfirmasi.' : ''
  )

  useEffect(() => {
    async function loadCatalogs() {
      try {
        const results = await Promise.all([
          supabase.from('hotels').select('*').order('id', { ascending: true }),
          supabase.from('destinations').select('*').order('id', { ascending: true }),
          supabase.from('culinaries').select('*').order('id', { ascending: true }),
          supabase.from('boats').select('*').order('id', { ascending: true }),
        ])
        const failedResult = results.find((result) => result.error)
        if (failedResult) {
          throw failedResult.error
        }

        setHotels(results[0].data || [])
        setDestinations(results[1].data || [])
        setCulinaries(results[2].data || [])
        setBoats(results[3].data || [])
      } catch (error) {
        setCatalogError(
          error instanceof Error
            ? `Katalog itinerary gagal dimuat: ${error.message}`
            : 'Katalog itinerary gagal dimuat. Silakan coba lagi.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadCatalogs()
  }, [])

  useEffect(() => {
    if (location.state?.boatBooking) {
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.pathname, location.state, navigate])

  const activityChoices = useMemo(() => {
    const catalogs = {
      destination: destinations.map((item) => ({
        id: String(item.id),
        name: item.name,
        detail: `${item.category || 'Destinasi'} · Tiket ${formatRupiah(item.ticket_price)}`,
        price: Number(item.ticket_price || 0),
      })),
      hotel: hotels.map((item) => ({
        id: String(item.id),
        name: item.name,
        detail: `${item.area || 'Parapat'} · ${formatRupiah(item.price_per_night)}/malam`,
        price: Number(item.price_per_night || 0),
      })),
      boat: boats.map((item) => ({
        id: String(item.id),
        name: item.name,
        detail: `${item.boat_type || 'Kapal'} · ${formatRupiah(item.price_per_trip)}/trip`,
        price: Number(item.price_per_trip || 0),
      })),
      culinary: culinaries.map((item) => ({
        id: String(item.id),
        name: item.name,
        detail: item.specialty || item.price_range || 'Kuliner lokal',
        price: CULINARY_PRICE_PER_PERSON,
      })),
    }

    return catalogs[activityType]
  }, [activityType, boats, culinaries, destinations, hotels])

  const selectedActivityItemId = activityChoices.some(
    (choice) => choice.id === activityItemId
  )
    ? activityItemId
    : activityChoices[0]?.id || ''

  const summary = useMemo(() => {
    const guestCount = Math.max(1, Number(people) || 1)
    const categories = { hotel: 0, destination: 0, boat: 0, culinary: 0 }

    for (const activity of activities) {
      const choice = getActivityChoice(activity, {
        hotels,
        destinations,
        boats,
        culinaries,
      })
      if (!choice) continue

      if (activity.type === 'destination') {
        categories.destination += choice.price * guestCount
      } else if (activity.type === 'culinary') {
        categories.culinary += CULINARY_PRICE_PER_PERSON * guestCount
      } else {
        categories[activity.type] += choice.price
      }
    }

    return {
      ...categories,
      total: Object.values(categories).reduce((total, cost) => total + cost, 0),
    }
  }, [activities, boats, culinaries, destinations, hotels, people])

  const orderMessage = [
    `Halo ParapatGo, saya ingin menanyakan itinerary "${title || 'Liburan Toba Saya'}".`,
    `Tanggal mulai: ${startDate}`,
    `Jumlah orang: ${Math.max(1, Number(people) || 1)}`,
    `Durasi: ${days.length} hari`,
    ...activities.map((activity) => {
      const dayIndex = days.findIndex((day) => day.id === activity.dayId)
      const choice = getActivityChoice(activity, { hotels, destinations, boats, culinaries })
      const typeLabel =
        ACTIVITY_TYPES.find((type) => type.value === activity.type)?.label || 'Aktivitas'
      return `${getDateForOffset(startDate, days[dayIndex]?.offset || 0)} ${activity.time}: ${typeLabel} - ${choice?.name || 'Pilihan tidak tersedia'}`
    }),
    `Estimasi biaya: ${formatRupiah(summary.total)}`,
    'Saya memahami harga bersifat indikatif dan ingin mengonfirmasi ketersediaan serta harga final.',
  ].join('\n')
  const orderUrl = `https://wa.me/6281260002026?text=${encodeURIComponent(orderMessage)}`

  function addActivity(event) {
    event.preventDefault()
    const choice = activityChoices.find((item) => item.id === selectedActivityItemId)
    if (!choice || !days.some((day) => day.id === activityDayId)) {
      setActivityError('Pilih hari dan aktivitas dari katalog yang tersedia.')
      return
    }

    setActivities((current) => [
      ...current,
      {
        id: createId(),
        dayId: activityDayId,
        type: activityType,
        itemId: choice.id,
        time: activityTime,
      },
    ])
    setActivityError('')
    setFeedback('')
  }

  function addDay() {
    const nextDay = { id: createId(), offset: days.length }
    setDays((current) => [...current, nextDay])
    setActivityDayId(nextDay.id)
  }

  function removeDay(dayId) {
    if (days.length <= 1) return
    setDays((current) =>
      current
        .filter((day) => day.id !== dayId)
        .map((day, offset) => ({ ...day, offset }))
    )
    setActivities((current) => current.filter((activity) => activity.dayId !== dayId))
    if (activityDayId === dayId) {
      setActivityDayId(days.find((day) => day.id !== dayId)?.id || '')
    }
  }

  function removeActivity(activityId) {
    setActivities((current) => current.filter((activity) => activity.id !== activityId))
  }

  function saveItinerary() {
    if (!title.trim() || !startDate || Number(people) < 1) {
      setFeedback('Lengkapi judul, tanggal mulai, dan jumlah orang terlebih dahulu.')
      return
    }

    const itinerary = {
      id: createId(),
      title: title.trim() || 'Liburan Toba Saya',
      startDate,
      people: Math.max(1, Number(people) || 1),
      days,
      activities,
      total: summary.total,
      savedAt: new Date().toISOString(),
    }
    const nextSaved = [itinerary, ...savedItineraries]

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSaved))
      setSavedItineraries(nextSaved)
      setFeedback('Itinerary tersimpan di browser ini.')
      setStorageError('')
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? `Itinerary tidak dapat disimpan: ${error.message}`
          : 'Itinerary tidak dapat disimpan di browser ini.'
      )
    }
  }

  function loadItinerary(itinerary) {
    setTitle(itinerary.title)
    setStartDate(itinerary.startDate)
    setPeople(itinerary.people)
    setDays(itinerary.days)
    setActivities(itinerary.activities)
    setActivityDayId(itinerary.days[0]?.id || '')
    setFeedback(`Draft "${itinerary.title}" dimuat.`)
  }

  function deleteSavedItinerary(itineraryId) {
    const nextSaved = savedItineraries.filter((itinerary) => itinerary.id !== itineraryId)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSaved))
      setSavedItineraries(nextSaved)
      setFeedback('Itinerary tersimpan dihapus.')
      setStorageError('')
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? `Itinerary tidak dapat dihapus: ${error.message}`
          : 'Itinerary tidak dapat dihapus dari browser ini.'
      )
    }
  }

  return (
    <div>
      <div className="itinerary-hero bg-lakeBlue text-white py-10">
        <div className="itinerary-container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-[11px] font-bold tracking-widest uppercase text-goldToba">
            CUSTOM ITINERARY
          </span>
          <h1 className="font-heading text-3xl font-extrabold mt-1">
            Rancang Perjalanan Toba Anda
          </h1>
          <p className="text-sm text-teal-100 mt-1">
            Tambahkan destinasi, hotel, kapal, dan kuliner per hari. Buat draf itinerary, lalu hubungi kami untuk konfirmasi.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="itinerary-container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-sm text-gray-500">
          Memuat katalog itinerary...
        </div>
      ) : catalogError ? (
        <div
          className="itinerary-container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-sm text-red-700"
          role="alert"
        >
          {catalogError}
        </div>
      ) : (
        <div className="itinerary-container itinerary-builder max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="itinerary-panels lg:col-span-8 space-y-6">
            <div
              className="itinerary-panel itinerary-trip-details bg-white p-5 rounded-xl border border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-3"
            >
              <div>
                <label htmlFor="itinerary-title" className="mb-1 block text-xs font-semibold text-gray-600">
                  Judul
                </label>
                <input
                  id="itinerary-title"
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label htmlFor="itinerary-start-date" className="mb-1 block text-xs font-semibold text-gray-600">
                  Tanggal mulai
                </label>
                <input
                  id="itinerary-start-date"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label htmlFor="itinerary-people" className="mb-1 block text-xs font-semibold text-gray-600">
                  Jumlah orang
                </label>
                <input
                  id="itinerary-people"
                  type="number"
                  min="1"
                  value={people}
                  onChange={(event) => setPeople(event.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  required
                />
              </div>
            </div>

            <form
              onSubmit={addActivity}
              className="itinerary-panel itinerary-activity-form bg-white p-5 rounded-xl border border-gray-200 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
            >
              <div className="md:col-span-2">
                <label htmlFor="activity-day" className="mb-1 block text-xs font-semibold text-gray-600">
                  Hari
                </label>
                <select
                  id="activity-day"
                  value={activityDayId}
                  onChange={(event) => setActivityDayId(event.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
                >
                  {days.map((day, index) => (
                    <option key={day.id} value={day.id}>
                      Hari {index + 1}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-3">
                <label htmlFor="activity-type" className="mb-1 block text-xs font-semibold text-gray-600">
                  Jenis
                </label>
                <select
                  id="activity-type"
                  value={activityType}
                  onChange={(event) => {
                    setActivityType(event.target.value)
                    setActivityItemId('')
                  }}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
                >
                  {ACTIVITY_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-3">
                <label htmlFor="activity-item" className="mb-1 block text-xs font-semibold text-gray-600">
                  Pilih
                </label>
                <select
                  id="activity-item"
                  value={selectedActivityItemId}
                  onChange={(event) => setActivityItemId(event.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
                  required
                >
                  <option value="" disabled>
                    {activityChoices.length ? 'Pilih dari katalog' : 'Belum ada pilihan'}
                  </option>
                  {activityChoices.map((choice) => (
                    <option key={choice.id} value={choice.id}>
                      {choice.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label htmlFor="activity-time" className="mb-1 block text-xs font-semibold text-gray-600">
                  Jam
                </label>
                <input
                  id="activity-time"
                  type="time"
                  value={activityTime}
                  onChange={(event) => setActivityTime(event.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={!activityChoices.length}
                  className="inline-flex min-h-10 w-full items-center justify-center gap-1 rounded-lg bg-ulosRed px-3 py-2 text-sm font-semibold text-white transition hover:bg-deepMaroon active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Tambah
                </button>
              </div>
              {activityError && (
                <p className="md:col-span-12 text-xs text-red-700" role="alert">
                  {activityError}
                </p>
              )}
            </form>

            {days.map((day, index) => {
              const date = getDateForOffset(startDate, day.offset)
              const dayActivities = activities.filter((activity) => activity.dayId === day.id)

              return (
                <section
                  key={day.id}
                  className="itinerary-panel itinerary-day bg-white p-5 rounded-xl border border-gray-200"
                  aria-labelledby={`itinerary-day-${day.id}`}
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h2
                      id={`itinerary-day-${day.id}`}
                      className="inline-flex rounded-md bg-ulosRed px-3 py-1 text-xs font-bold text-white"
                    >
                      Hari {index + 1} · {date || 'Pilih tanggal mulai'}
                    </h2>
                    {days.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeDay(day.id)}
                        className="min-h-10 rounded px-2 text-xs font-medium text-ulosRed underline underline-offset-2 hover:text-deepMaroon active:opacity-70"
                      >
                        Hapus hari
                      </button>
                    )}
                  </div>
                  {dayActivities.length ? (
                    <ul className="divide-y divide-gray-100">
                      {dayActivities.map((activity) => {
                        const choice = getActivityChoice(activity, {
                          hotels,
                          destinations,
                          boats,
                          culinaries,
                        })
                        const typeLabel =
                          ACTIVITY_TYPES.find((type) => type.value === activity.type)?.label ||
                          'Aktivitas'

                        return (
                          <li
                            key={activity.id}
                            className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-charcoalToba">
                                {activity.time} · {typeLabel}: {choice?.name || 'Pilihan tidak tersedia'}
                              </p>
                              <p className="mt-0.5 text-xs text-gray-500">
                                {choice?.detail || 'Item katalog sudah tidak tersedia'}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeActivity(activity.id)}
                              aria-label={`Hapus ${typeLabel}: ${choice?.name || 'aktivitas'}`}
                              className="inline-flex min-h-10 items-center gap-1 rounded px-2 text-xs text-gray-600 hover:bg-gray-100 hover:text-ulosRed active:opacity-70"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                              Hapus
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  ) : (
                    <p className="text-xs text-gray-500">Belum ada aktivitas pada hari ini.</p>
                  )}
                </section>
              )
            })}

            <button
              type="button"
              onClick={addDay}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-charcoalToba transition hover:border-ulosRed hover:text-ulosRed active:bg-warmGray"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah Hari
            </button>
          </div>

          <aside className="lg:col-span-4">
            <div className="itinerary-summary-panel bg-white p-6 rounded-2xl border border-gray-200 shadow-sm sticky top-20 space-y-4">
              <div className="itinerary-summary-heading text-charcoalToba">
                <h2 className="text-base font-bold">Estimasi Biaya</h2>
              </div>

              <div className="border-b border-gray-100 pb-4">
                <p className="itinerary-total-price font-heading text-3xl font-extrabold text-ulosRed">
                  {formatRupiah(summary.total)}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-gray-600">
                  {Math.max(1, Number(people) || 1)} orang · {days.length} hari · Harga indikatif, belum termasuk transportasi di luar pilihan. Kuliner Rp50.000/orang per kunjungan.
                </p>
              </div>

              <div className="rounded-lg border border-goldToba/50 bg-creamToba px-3 py-2.5 text-xs leading-relaxed text-deepMaroon">
                Harga bersifat <strong>indikatif (referensi)</strong>, bukan tarif pasti atau ketersediaan langsung. Harga final dikonfirmasi mitra.
              </div>

              <div className="space-y-2 border-b border-gray-100 pb-4 text-xs">
                <div className="flex justify-between gap-3 text-gray-600">
                  <span>Hotel (per malam)</span>
                  <span>{formatRupiah(summary.hotel)}</span>
                </div>
                <div className="flex justify-between gap-3 text-gray-600">
                  <span>Destinasi (per orang)</span>
                  <span>{formatRupiah(summary.destination)}</span>
                </div>
                <div className="flex justify-between gap-3 text-gray-600">
                  <span>Kapal (per trip)</span>
                  <span>{formatRupiah(summary.boat)}</span>
                </div>
                <div className="flex justify-between gap-3 text-gray-600">
                  <span>Kuliner</span>
                  <span>{formatRupiah(summary.culinary)}</span>
                </div>
                <div className="flex items-baseline justify-between gap-3 pt-2">
                  <span className="text-sm font-bold text-charcoalToba">Total Estimasi</span>
                  <span className="font-heading text-lg font-extrabold text-ulosRed">
                    {formatRupiah(summary.total)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={saveItinerary}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-charcoalToba transition hover:border-tobaTeal hover:text-tobaTeal active:bg-warmGray"
              >
                <Bookmark className="h-4 w-4" aria-hidden="true" />
                Simpan Itinerary
              </button>
              <a
                href={orderUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-ulosRed px-4 py-2.5 text-sm font-bold text-white transition hover:bg-deepMaroon active:scale-[0.99]"
              >
                Pesan Itinerary Ini
              </a>

              {feedback && (
                <p className="text-xs text-tobaTeal" role="status">
                  {feedback}
                </p>
              )}
              {storageError && (
                <p className="text-xs text-red-700" role="alert">
                  {storageError}
                </p>
              )}

              <div className="border-t border-gray-100 pt-4">
                <h2 className="text-sm font-bold text-charcoalToba">Itinerary Tersimpan</h2>
                <p className="mb-3 mt-1 text-xs text-gray-500">
                  Draft hanya tersimpan di browser ini.
                </p>
                {savedItineraries.length === 0 ? (
                  <p className="text-xs text-gray-500">Belum ada itinerary tersimpan di browser ini.</p>
                ) : (
                  <ul className="space-y-2">
                    {savedItineraries.map((itinerary) => (
                      <li
                        key={itinerary.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-charcoalToba">
                            {itinerary.title}
                          </p>
                          <p className="mt-1 text-[11px] text-gray-500">
                            {itinerary.days.length} hari · {formatRupiah(itinerary.total)}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            onClick={() => loadItinerary(itinerary)}
                            className="min-h-10 rounded px-2 text-xs font-semibold text-tobaTeal hover:bg-teal-50 active:opacity-70"
                          >
                            Buka
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSavedItinerary(itinerary.id)}
                            aria-label={`Hapus itinerary ${itinerary.title}`}
                            className="min-h-10 rounded px-2 text-xs text-gray-600 hover:bg-gray-100 hover:text-ulosRed active:opacity-70"
                          >
                            Hapus
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}