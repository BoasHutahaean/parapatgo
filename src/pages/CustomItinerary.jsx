import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BadgeCheck, Bookmark, CreditCard, Plus, QrCode, Trash2 } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import PaymentPortalModal from '../components/PaymentPortalModal'
import EVoucherModal from '../components/EVoucherModal'
import {
  formatBookingCode,
  getOrderTotal,
  normalizeOrderStatus,
  normalizePaymentStatus,
  ORDER_STATUS_META,
} from '../lib/paymentUtils'
import {
  BOATS as FALLBACK_BOATS,
  DESTINATIONS as FALLBACK_DESTINATIONS,
  getProductImage,
  HOTELS as FALLBACK_HOTELS,
  RESTAURANTS as FALLBACK_CULINARIES,
} from '../data/catalogData'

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
    return {
      name: item.name,
      detail: item.area || 'Parapat',
      price: Number(item.price_per_night ?? item.price_min ?? 0),
      image: getProductImage(item, 'hotel'),
    }
  }
  if (activity.type === 'destination') {
    return {
      name: item.name,
      detail: item.category || 'Destinasi',
      price: Number(item.ticket_price || 0),
      image: getProductImage(item, 'destination'),
    }
  }
  if (activity.type === 'boat') {
    return {
      name: item.name,
      detail: item.boat_type || 'Kapal',
      price: Number(item.price_per_trip ?? item.price ?? 0),
      image: getProductImage(item, 'boat'),
    }
  }
  return {
    name: item.name,
    detail: item.specialty || 'Kuliner lokal',
    price: CULINARY_PRICE_PER_PERSON,
    image: getProductImage(item, 'culinary'),
  }
}

export default function CustomItinerary() {
  const location = useLocation()
  const navigate = useNavigate()
  const initialBoatBooking = location.state?.boatBooking
  const initialItineraryItem = location.state?.itineraryItem
  const initialActivityType = initialBoatBooking
    ? 'boat'
    : ACTIVITY_TYPES.some((type) => type.value === initialItineraryItem?.type)
      ? initialItineraryItem.type
      : ''
  const initialItemId = initialBoatBooking?.boatId
    ? String(initialBoatBooking.boatId)
    : initialActivityType && initialItineraryItem?.itemId
      ? String(initialItineraryItem.itemId)
      : ''
  const initialBookingDate =
    typeof initialBoatBooking?.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(initialBoatBooking.date)
      ? initialBoatBooking.date
      : getToday()
  const initialBookingPassengers = Number(initialBoatBooking?.passengers)
  const [hotels, setHotels] = useState(FALLBACK_HOTELS)
  const [destinations, setDestinations] = useState(FALLBACK_DESTINATIONS)
  const [culinaries, setCulinaries] = useState(FALLBACK_CULINARIES)
  const [boats, setBoats] = useState(FALLBACK_BOATS)
  const [loading, setLoading] = useState(true)
  const [catalogError, setCatalogError] = useState('')
  const [user, setUser] = useState(null)
  const [savingItinerary, setSavingItinerary] = useState(false)
  const [submittingBooking, setSubmittingBooking] = useState(false)
  const [bookingError, setBookingError] = useState(null)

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
    initialItemId
      ? [
          {
            id: createId(),
            dayId: 'day-1',
            type: initialActivityType,
            itemId: initialItemId,
            time: '09:00',
          },
        ]
      : []
  )
  const [activityDayId, setActivityDayId] = useState('day-1')
  const [activityType, setActivityType] = useState(initialActivityType || 'destination')
  const [activityItemId, setActivityItemId] = useState(initialItemId)
  const [activityTime, setActivityTime] = useState('09:00')
  const [activityError, setActivityError] = useState('')
  const [initialSaved] = useState(readSavedItineraries)
  const [savedItineraries, setSavedItineraries] = useState(initialSaved.itineraries)
  const [itineraryOrders, setItineraryOrders] = useState([])
  const [paymentModalOrder, setPaymentModalOrder] = useState(null)
  const [voucherModalOrder, setVoucherModalOrder] = useState(null)
  const autoOpenedOrderIdsRef = useRef(new Set())
  const [storageError, setStorageError] = useState(initialSaved.error)
  const [feedback, setFeedback] = useState(
    initialItemId ? 'Pilihan ditambahkan ke itinerary. Ketersediaan dan harga final perlu dikonfirmasi.' : ''
  )

  const syncItineraryOrders = useCallback(async () => {
    try {
      const allBookings = await api.bookings.list()
      const onlyItineraries = allBookings.filter((entry) => entry.kind === 'itinerary')
      setItineraryOrders(onlyItineraries)

      const newlyApproved = onlyItineraries.find((order) => {
        const status = normalizeOrderStatus(order.status)
        const paymentStatus = normalizePaymentStatus(order.payment_status, status)
        return (
          status === 'approved_unpaid' &&
          paymentStatus === 'unpaid' &&
          !autoOpenedOrderIdsRef.current.has(order.id)
        )
      })
      if (newlyApproved) {
        autoOpenedOrderIdsRef.current.add(newlyApproved.id)
        setPaymentModalOrder((current) => current || newlyApproved)
      }
    } catch {
      // Abaikan error refresh latar belakang
    }
  }, [])

  useEffect(() => {
    async function loadCatalogs() {
      try {
        const [results, currentUser] = await Promise.all([
          Promise.all([
            api.catalog.list('hotels'),
            api.catalog.list('destinations'),
            api.catalog.list('culinaries'),
            api.catalog.list('boats'),
          ]),
          api.auth.me(),
        ])

        setHotels(results[0])
        setDestinations(results[1])
        setCulinaries(results[2])
        setBoats(results[3])
        setUser(currentUser)
        if (currentUser) {
          try {
            const saved = await api.itineraries.list()
            const accountItineraries = saved.map((itinerary) => ({
              id: `account-${itinerary.id}`,
              serverId: itinerary.id,
              title: itinerary.title,
              startDate: itinerary.start_date,
              people: Number(itinerary.people),
              days: itinerary.days,
              activities: itinerary.activities,
              total: Number(itinerary.estimate_total || 0),
            }))
            setSavedItineraries([...accountItineraries, ...initialSaved.itineraries])
            await syncItineraryOrders()
          } catch (error) {
            setStorageError(error.message)
          }
        }
      } catch (error) {
        console.warn('Menggunakan katalog lokal untuk itinerary:', error)
        setCatalogError(
          error instanceof Error
            ? `Katalog online tidak tersedia; menampilkan data lokal. (${error.message})`
            : 'Katalog online tidak tersedia; menampilkan data lokal.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadCatalogs()
  }, [initialSaved.itineraries, syncItineraryOrders])

  useEffect(() => {
    if (!user?.id) return undefined
    const unsubscribe = api.bookings.subscribeToChanges(() => {
      syncItineraryOrders()
    }, user.id)
    const intervalId = window.setInterval(syncItineraryOrders, 12000)
    return () => {
      unsubscribe()
      window.clearInterval(intervalId)
    }
  }, [user?.id, syncItineraryOrders])

  useEffect(() => {
    if (location.state?.boatBooking || location.state?.itineraryItem) {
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
        image: getProductImage(item, 'destination'),
      })),
      hotel: hotels.map((item) => ({
        id: String(item.id),
        name: item.name,
        detail: `${item.area || 'Parapat'} · ${formatRupiah(item.price_per_night ?? item.price_min)}/malam`,
        price: Number(item.price_per_night ?? item.price_min ?? 0),
        image: getProductImage(item, 'hotel'),
      })),
      boat: boats.map((item) => ({
        id: String(item.id),
        name: item.name,
        detail: `${item.boat_type || 'Kapal'} · ${formatRupiah(item.price_per_trip ?? item.price)}/trip`,
        price: Number(item.price_per_trip ?? item.price ?? 0),
        image: getProductImage(item, 'boat'),
      })),
      culinary: culinaries.map((item) => ({
        id: String(item.id),
        name: item.name,
        detail: item.specialty || item.price_range || 'Kuliner lokal',
        price: CULINARY_PRICE_PER_PERSON,
        image: getProductImage(item, 'culinary'),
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

  async function saveItinerary() {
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

    setSavingItinerary(true)
    try {
      if (user) {
        const result = await api.itineraries.create({
          title: itinerary.title,
          start_date: startDate,
          people: itinerary.people,
          days,
          activities,
          estimate_total: summary.total,
        })
        setSavedItineraries((current) => [
          { ...itinerary, id: `account-${result.id}`, serverId: result.id },
          ...current,
        ])
        setFeedback('Itinerary disimpan ke akun Anda.')
      } else {
        const nextSaved = [itinerary, ...savedItineraries]
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(nextSaved.filter((item) => !item.serverId))
        )
        setSavedItineraries(nextSaved)
        setFeedback('Draf tersimpan di browser ini. Masuk untuk menyimpannya ke akun.')
      }
      setStorageError('')
    } catch (error) {
      setStorageError(`Itinerary tidak dapat disimpan: ${error.message}`)
    } finally {
      setSavingItinerary(false)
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

  async function deleteSavedItinerary(itinerary) {
    if (itinerary.serverId) {
      try {
        await api.itineraries.remove(itinerary.serverId)
      } catch (error) {
        setStorageError(`Itinerary tidak dapat dihapus: ${error.message}`)
        return
      }
    }
    const nextSaved = savedItineraries.filter((item) => item.id !== itinerary.id)
    setSavedItineraries(nextSaved)
    try {
      const localDrafts = nextSaved.filter((item) => !item.serverId)
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(localDrafts))
      setFeedback(itinerary.serverId ? 'Itinerary dihapus dari akun.' : 'Draf itinerary dihapus.')
      setStorageError('')
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? `Itinerary tidak dapat dihapus: ${error.message}`
          : 'Itinerary tidak dapat dihapus dari browser ini.'
      )
    }
  }

  async function submitItineraryRequest() {
    setBookingError(null)
    if (activities.length === 0) {
      setBookingError(new Error('Tambahkan minimal satu aktivitas sebelum mengirim permintaan.'))
      return
    }
    setSubmittingBooking(true)
    try {
      await api.bookings.create({
        kind: 'itinerary',
        item_name: title.trim() || 'Itinerary perjalanan',
        start_date: startDate,
        guest_count: Math.max(1, Number(people) || 1),
        room_count: 1,
        estimate_total: summary.total,
        notes: '',
        itinerary: { days, activities },
      })
      navigate('/pesanan')
    } catch (error) {
      setBookingError(error)
    } finally {
      setSubmittingBooking(false)
    }
  }

  return (
    <div className="overflow-x-hidden">
      <div className="itinerary-hero bg-lakeBlue text-white py-8 sm:py-10">
        <div className="itinerary-container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-[11px] font-bold tracking-widest uppercase text-goldToba">
            CUSTOM ITINERARY
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold mt-1 leading-tight break-words">
            Rancang Perjalanan Toba Anda
          </h1>
          <p className="text-xs sm:text-sm text-teal-100 mt-1.5 leading-relaxed">
            Tambahkan destinasi, hotel, kapal, dan kuliner per hari. Buat draf itinerary, lalu hubungi kami untuk konfirmasi.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="itinerary-container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-sm text-gray-500">
          Memuat katalog itinerary...
        </div>
      ) : (
        <div className="itinerary-container itinerary-builder max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
          {catalogError && (
            <p className="min-w-0 lg:col-span-12 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm leading-relaxed break-words text-amber-900" role="status">
              {catalogError}
            </p>
          )}
          <div className="itinerary-panels min-w-0 lg:col-span-8 space-y-5 sm:space-y-6">
            <div
              className="itinerary-panel itinerary-trip-details bg-white p-4 sm:p-5 rounded-xl border border-gray-200 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4"
            >
              <div className="min-w-0 sm:col-span-2 md:col-span-1">
                <label htmlFor="itinerary-title" className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Judul
                </label>
                <input
                  id="itinerary-title"
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="min-h-11 w-full min-w-0 rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="itinerary-start-date" className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Tanggal mulai
                </label>
                <input
                  id="itinerary-start-date"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  className="min-h-11 w-full min-w-0 rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="itinerary-people" className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Jumlah orang
                </label>
                <input
                  id="itinerary-people"
                  type="number"
                  min="1"
                  value={people}
                  onChange={(event) => setPeople(event.target.value)}
                  className="min-h-11 w-full min-w-0 rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  required
                />
              </div>
            </div>

            <form
              onSubmit={addActivity}
              className="itinerary-panel itinerary-activity-form bg-white p-4 sm:p-5 rounded-xl border border-gray-200 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3.5 sm:gap-4 items-end"
            >
              <div className="min-w-0 md:col-span-2">
                <label htmlFor="activity-day" className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Hari
                </label>
                <select
                  id="activity-day"
                  value={activityDayId}
                  onChange={(event) => setActivityDayId(event.target.value)}
                  className="min-h-11 w-full min-w-0 max-w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
                >
                  {days.map((day, index) => (
                    <option key={day.id} value={day.id}>
                      Hari {index + 1}
                    </option>
                  ))}
                </select>
              </div>
              <div className="min-w-0 md:col-span-3">
                <label htmlFor="activity-type" className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Jenis
                </label>
                <select
                  id="activity-type"
                  value={activityType}
                  onChange={(event) => {
                    setActivityType(event.target.value)
                    setActivityItemId('')
                  }}
                  className="min-h-11 w-full min-w-0 max-w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
                >
                  {ACTIVITY_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="min-w-0 sm:col-span-2 md:col-span-3">
                <label htmlFor="activity-item" className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Pilih
                </label>
                <select
                  id="activity-item"
                  value={selectedActivityItemId}
                  onChange={(event) => setActivityItemId(event.target.value)}
                  className="min-h-11 w-full min-w-0 max-w-full truncate rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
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
              <div className="min-w-0 md:col-span-2">
                <label htmlFor="activity-time" className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Jam
                </label>
                <input
                  id="activity-time"
                  type="time"
                  value={activityTime}
                  onChange={(event) => setActivityTime(event.target.value)}
                  className="min-h-11 w-full min-w-0 rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div className="min-w-0 sm:col-span-2 md:col-span-2">
                <button
                  type="submit"
                  disabled={!activityChoices.length}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-ulosRed px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-deepMaroon active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Tambah
                </button>
              </div>
              {activityError && (
                <p className="min-w-0 sm:col-span-2 md:col-span-12 text-xs leading-snug break-words text-red-700" role="alert">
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
                  className="itinerary-panel itinerary-day min-w-0 bg-white p-4 sm:p-5 rounded-xl border border-gray-200"
                  aria-labelledby={`itinerary-day-${day.id}`}
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h2
                      id={`itinerary-day-${day.id}`}
                      className="inline-flex max-w-full flex-wrap items-center rounded-md bg-ulosRed px-3 py-1 text-xs font-bold leading-snug break-words text-white"
                    >
                      Hari {index + 1} · {date || 'Pilih tanggal mulai'}
                    </h2>
                    {days.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeDay(day.id)}
                        className="min-h-10 shrink-0 rounded px-2 text-xs font-medium text-ulosRed underline underline-offset-2 hover:text-deepMaroon active:opacity-70"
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
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 py-3.5 first:pt-0 last:pb-0"
                          >
                            <div className="flex min-w-0 flex-1 items-start sm:items-center gap-3">
                              {choice?.image && (
                                <img
                                  src={choice.image}
                                  alt={choice.name}
                                  width="64"
                                  height="64"
                                  loading="lazy"
                                  className="h-14 w-14 shrink-0 rounded-md object-cover"
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold leading-snug break-words text-charcoalToba">
                                  {activity.time} · {typeLabel}: {choice?.name || 'Pilihan tidak tersedia'}
                                </p>
                                <p className="mt-1 text-xs leading-snug break-words text-gray-500">
                                  {choice?.detail || 'Item katalog sudah tidak tersedia'}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeActivity(activity.id)}
                              aria-label={`Hapus ${typeLabel}: ${choice?.name || 'aktivitas'}`}
                              className="inline-flex min-h-10 self-end sm:self-center shrink-0 items-center gap-1 rounded px-2.5 text-xs text-gray-600 hover:bg-gray-100 hover:text-ulosRed active:opacity-70"
                            >
                              <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                              Hapus
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  ) : (
                    <p className="text-xs leading-relaxed text-gray-500">Belum ada aktivitas pada hari ini.</p>
                  )}
                </section>
              )
            })}

            <button
              type="button"
              onClick={addDay}
              className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-charcoalToba transition hover:border-ulosRed hover:text-ulosRed active:bg-warmGray"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              Tambah Hari
            </button>
          </div>

          <aside className="min-w-0 lg:col-span-4">
            <div className="itinerary-summary-panel min-w-0 bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm lg:sticky lg:top-20 space-y-4">
              <div className="itinerary-summary-heading text-charcoalToba">
                <h2 className="text-base font-bold">Estimasi Biaya</h2>
              </div>

              <div className="border-b border-gray-100 pb-4">
                <p className="itinerary-total-price font-heading text-2xl sm:text-3xl font-extrabold break-words text-ulosRed">
                  {formatRupiah(summary.total)}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed break-words text-gray-600">
                  {Math.max(1, Number(people) || 1)} orang · {days.length} hari · Harga indikatif, belum termasuk transportasi di luar pilihan. Kuliner Rp50.000/orang per kunjungan.
                </p>
              </div>

              <div className="rounded-lg border border-goldToba/50 bg-creamToba px-3 py-2.5 text-xs leading-relaxed break-words text-deepMaroon">
                Harga bersifat <strong>indikatif (referensi)</strong>, bukan tarif pasti atau ketersediaan langsung. Harga final dikonfirmasi mitra.
              </div>

              <div className="space-y-2 border-b border-gray-100 pb-4 text-xs">
                <div className="flex items-baseline justify-between gap-3 text-gray-600 min-w-0">
                  <span className="min-w-0 break-words">Hotel (per malam)</span>
                  <span className="shrink-0">{formatRupiah(summary.hotel)}</span>
                </div>
                <div className="flex items-baseline justify-between gap-3 text-gray-600 min-w-0">
                  <span className="min-w-0 break-words">Destinasi (per orang)</span>
                  <span className="shrink-0">{formatRupiah(summary.destination)}</span>
                </div>
                <div className="flex items-baseline justify-between gap-3 text-gray-600 min-w-0">
                  <span className="min-w-0 break-words">Kapal (per trip)</span>
                  <span className="shrink-0">{formatRupiah(summary.boat)}</span>
                </div>
                <div className="flex items-baseline justify-between gap-3 text-gray-600 min-w-0">
                  <span className="min-w-0 break-words">Kuliner</span>
                  <span className="shrink-0">{formatRupiah(summary.culinary)}</span>
                </div>
                <div className="flex items-baseline justify-between gap-3 pt-2 min-w-0">
                  <span className="text-sm font-bold text-charcoalToba">Total Estimasi</span>
                  <span className="shrink-0 font-heading text-lg font-extrabold text-ulosRed">
                    {formatRupiah(summary.total)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={saveItinerary}
                disabled={savingItinerary}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-charcoalToba transition hover:border-tobaTeal hover:text-tobaTeal active:bg-warmGray"
              >
                <Bookmark className="h-4 w-4 shrink-0" aria-hidden="true" />
                {savingItinerary ? 'Menyimpan...' : user ? 'Simpan ke Akun' : 'Simpan Draf'}
              </button>
              <button
                type="button"
                onClick={submitItineraryRequest}
                disabled={submittingBooking}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-ulosRed px-4 py-2.5 text-sm font-bold text-white transition hover:bg-deepMaroon active:scale-[0.99]"
              >
                {submittingBooking ? 'Mengirim...' : 'Ajukan Permintaan Itinerary'}
              </button>

              {feedback && (
                <p className="text-xs leading-snug break-words text-tobaTeal" role="status">
                  {feedback}
                </p>
              )}
              {bookingError && (
                <div className="text-xs leading-snug break-words text-red-700" role="alert">
                  <p>{bookingError.message}</p>
                  {bookingError.status === 401 && (
                    <Link to="/login" className="mt-1 inline-block font-semibold underline">
                      Masuk untuk mengajukan permintaan
                    </Link>
                  )}
                </div>
              )}
              {storageError && (
                <p className="text-xs leading-snug break-words text-red-700" role="alert">
                  {storageError}
                </p>
              )}

              {user && itineraryOrders.length > 0 && (
                <div className="border-t border-gray-100 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-charcoalToba">Status Pesanan Itinerary</h2>
                    <Link
                      to="/pesanan"
                      className="text-[11px] font-bold text-tobaTeal hover:underline shrink-0"
                    >
                      Semua Pesanan →
                    </Link>
                  </div>
                  <ul className="mt-2.5 space-y-2.5">
                    {itineraryOrders.slice(0, 3).map((order) => {
                      const status = normalizeOrderStatus(order.status)
                      const paymentStatus = normalizePaymentStatus(order.payment_status, status)
                      const statusMeta = ORDER_STATUS_META[status] || ORDER_STATUS_META.pending_approval
                      return (
                        <li
                          key={order.id}
                          className="rounded-xl border border-gray-200 bg-warmGray/60 p-3 space-y-2"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <span className="font-mono text-[10px] font-bold text-tobaTeal">
                                {formatBookingCode(order)}
                              </span>
                              <p className="text-xs font-bold leading-snug break-words text-charcoalToba">
                                {order.item_name}
                              </p>
                              <p className="text-[11px] font-semibold text-ulosRed">
                                {formatRupiah(getOrderTotal(order))}
                              </p>
                            </div>
                            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${statusMeta.badgeClass}`}>
                              {statusMeta.shortLabel}
                            </span>
                          </div>

                          {order.admin_note && (
                            <p className="text-[11px] leading-snug break-words text-deepMaroon bg-creamToba/70 rounded px-2 py-1">
                              Admin: {order.admin_note}
                            </p>
                          )}

                          {status === 'approved_unpaid' && (
                            <button
                              type="button"
                              onClick={() => setPaymentModalOrder(order)}
                              className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-ulosRed px-3 py-2 text-xs font-bold text-white hover:bg-deepMaroon"
                            >
                              <CreditCard className="h-3.5 w-3.5 shrink-0 text-goldToba" />
                              <span className="break-words">
                                {paymentStatus === 'pending_verification'
                                  ? `Menunggu Verifikasi (${order.payment_method})`
                                  : 'Pilih Metode Pembayaran'}
                              </span>
                            </button>
                          )}

                          {status === 'paid' && (
                            <button
                              type="button"
                              onClick={() => setVoucherModalOrder(order)}
                              className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-charcoalToba px-3 py-2 text-xs font-bold text-goldToba hover:bg-deepMaroon"
                            >
                              <QrCode className="h-3.5 w-3.5 shrink-0" />
                              <span>Buka E-Voucher QR</span>
                            </button>
                          )}

                          {status === 'pending_approval' && (
                            <p className="flex items-start gap-1.5 text-[11px] leading-snug text-gray-500">
                              <BadgeCheck className="h-3.5 w-3.5 shrink-0 mt-0.5 text-goldToba" />
                              <span>Menunggu persetujuan admin untuk mengaktifkan pembayaran.</span>
                            </p>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}

              <div className="border-t border-gray-100 pt-4">
                <h2 className="text-sm font-bold text-charcoalToba">Itinerary Tersimpan</h2>
                <p className="mb-3 mt-1 text-xs leading-snug text-gray-500">
                  Draf bisa tersimpan lokal; itinerary akun tersimpan di database.
                </p>
                {savedItineraries.length === 0 ? (
                  <p className="text-xs text-gray-500">Belum ada itinerary tersimpan di browser ini.</p>
                ) : (
                  <ul className="space-y-2.5">
                    {savedItineraries.map((itinerary) => (
                      <li
                        key={itinerary.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 rounded-lg border border-gray-200 p-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold leading-snug break-words text-charcoalToba">
                            {itinerary.title}
                          </p>
                          <p className="mt-1 text-[11px] leading-snug break-words text-gray-500">
                            {itinerary.days.length} hari · {formatRupiah(itinerary.total)} · {itinerary.serverId ? 'Akun' : 'Draf lokal'}
                          </p>
                        </div>
                        <div className="flex shrink-0 justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => loadItinerary(itinerary)}
                            className="min-h-10 rounded px-2.5 text-xs font-semibold text-tobaTeal hover:bg-teal-50 active:opacity-70"
                          >
                            Buka
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSavedItinerary(itinerary)}
                            aria-label={`Hapus itinerary ${itinerary.title}`}
                            className="min-h-10 rounded px-2.5 text-xs text-gray-600 hover:bg-gray-100 hover:text-ulosRed active:opacity-70"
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

      {paymentModalOrder && (
        <PaymentPortalModal
          order={paymentModalOrder}
          onClose={() => setPaymentModalOrder(null)}
          onSubmitted={(updated) => {
            setPaymentModalOrder(null)
            setFeedback(
              `Konfirmasi pembayaran via ${updated.payment_method} (${formatBookingCode(
                updated
              )}) terkirim. Menunggu verifikasi admin.`
            )
            syncItineraryOrders()
          }}
        />
      )}

      {voucherModalOrder && (
        <EVoucherModal
          order={voucherModalOrder}
          onClose={() => setVoucherModalOrder(null)}
        />
      )}
    </div>
  )
}