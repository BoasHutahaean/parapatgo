import { supabase } from './supabaseClient'

const ADMIN_EMAILS = new Set(['admin@parapatgo.id'])
const CATALOG_TYPES = new Set([
  'hotels',
  'destinations',
  'culinaries',
  'boats',
  'tour_packages',
])
const BOOKING_TABLES = {
  hotel: 'hotels',
  culinary: 'culinaries',
  boat: 'boats',
  package: 'tour_packages',
}

function throwIfError(error) {
  if (error) throw error
}

function requestError(message, status) {
  const error = new Error(message)
  error.status = status
  return error
}

function announceAuthChange() {
  window.dispatchEvent(new Event('parapatgo:auth-changed'))
}

async function getCurrentUser() {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
  throwIfError(sessionError)
  const authUser = sessionData.session?.user
  if (!authUser) return null

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('full_name, phone, role')
    .eq('id', authUser.id)
    .maybeSingle()
  throwIfError(profileError)

  const email = authUser.email || ''
  const isAdmin =
    String(profile?.role || '').toLowerCase() === 'admin' ||
    ADMIN_EMAILS.has(email.toLowerCase())

  return {
    id: authUser.id,
    email,
    full_name:
      profile?.full_name ||
      authUser.user_metadata?.full_name ||
      email.split('@')[0] ||
      'Pengguna',
    phone: profile?.phone || authUser.user_metadata?.phone || '',
    role: isAdmin ? 'admin' : 'customer',
  }
}

async function requireCurrentUser() {
  const user = await getCurrentUser()
  if (!user) throw requestError('Silakan masuk untuk melanjutkan.', 401)
  return user
}

async function requireAdmin() {
  const user = await requireCurrentUser()
  if (user.role !== 'admin') {
    throw requestError('Hanya admin yang dapat mengelola katalog.', 403)
  }
  return user
}

function validateCatalogType(type) {
  if (!CATALOG_TYPES.has(type)) {
    throw requestError('Jenis katalog tidak ditemukan.', 404)
  }
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function countNights(startDate, endDate) {
  return Math.max(
    1,
    Math.round(
      (new Date(`${endDate}T00:00:00Z`).getTime() -
        new Date(`${startDate}T00:00:00Z`).getTime()) /
        86400000
    )
  )
}

async function getCatalogItem(type, id) {
  const { data, error } = await supabase
    .from(type)
    .select('*')
    .eq('id', id)
    .maybeSingle()
  throwIfError(error)
  if (!data) throw requestError('Layanan yang dipilih sudah tidak tersedia.', 404)
  return data
}

async function createBooking(booking) {
  const user = await requireCurrentUser()
  const kind = booking.kind
  const supportedKinds = [...Object.keys(BOOKING_TABLES), 'itinerary']
  if (!supportedKinds.includes(kind)) {
    throw requestError('Pilih layanan yang valid sebelum mengajukan permintaan.', 422)
  }

  const guestCount = Number(booking.guest_count || 1)
  const roomCount = Number(booking.room_count || 1)
  const startDate = String(booking.start_date || '')
  const endDate = String(booking.end_date || '')
  const startTime = String(booking.start_time || '')
  if (
    !Number.isInteger(guestCount) ||
    guestCount < 1 ||
    guestCount > 100 ||
    !Number.isInteger(roomCount) ||
    roomCount < 1 ||
    roomCount > 20 ||
    !validDate(startDate)
  ) {
    throw requestError('Tanggal, jumlah orang, atau jumlah kamar tidak valid.', 422)
  }

  const today = new Date()
  const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate()
  ).padStart(2, '0')}`
  if (startDate < todayString) {
    throw requestError('Tanggal permintaan tidak boleh sudah lewat.', 422)
  }
  if (endDate && (!validDate(endDate) || endDate < startDate)) {
    throw requestError('Tanggal selesai tidak boleh sebelum tanggal mulai.', 422)
  }
  if (kind === 'hotel' && !endDate) {
    throw requestError('Tanggal check-out wajib diisi untuk permintaan hotel.', 422)
  }
  if (kind === 'culinary' && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(startTime)) {
    throw requestError('Jam reservasi kuliner wajib diisi dengan format yang valid.', 422)
  }

  let itemId = null
  let itemName = String(booking.item_name || 'Itinerary perjalanan').trim()
  let estimate = Number(booking.estimate_total || 0)
  let selectedMenuItems = []
  let itinerary = null

  if (kind === 'itinerary') {
    itinerary = booking.itinerary
    if (
      !itemName ||
      !Number.isFinite(estimate) ||
      estimate < 0 ||
      !Array.isArray(itinerary?.days) ||
      itinerary.days.length < 1 ||
      !Array.isArray(itinerary?.activities)
    ) {
      throw requestError('Judul dan rincian itinerary tidak valid.', 422)
    }
  } else {
    const table = BOOKING_TABLES[kind]
    itemId = Number(booking.item_id)
    if (!Number.isSafeInteger(itemId) || itemId < 1) {
      throw requestError('Pilih layanan yang valid sebelum mengajukan permintaan.', 422)
    }
    const item = await getCatalogItem(table, itemId)
    itemName = item.name || item.title

    if (kind === 'hotel') {
      estimate = Number(item.price_per_night ?? item.price_min ?? 0) *
        countNights(startDate, endDate) *
        roomCount
    } else if (kind === 'culinary') {
      const requestedItems = booking.menu_items || []
      if (!Array.isArray(requestedItems)) {
        throw requestError('Pilihan menu tidak valid.', 422)
      }
      const availableItems = Array.isArray(item.menu_items) ? item.menu_items : []
      if (requestedItems.some((menuItem) => !availableItems.includes(menuItem))) {
        throw requestError('Pilihan menu tidak tersedia.', 422)
      }
      selectedMenuItems = requestedItems
      estimate = Number(item.price_estimate || 0) * guestCount
    } else if (kind === 'boat') {
      if (guestCount > Number(item.capacity || 0)) {
        throw requestError('Jumlah penumpang melebihi kapasitas kapal.', 422)
      }
      estimate = Number(item.price_per_trip ?? item.price ?? 0)
    } else {
      estimate = Number(item.price_per_person || 0) * guestCount
    }
  }

  if (!Number.isFinite(estimate) || estimate < 0) {
    throw requestError('Estimasi harga tidak valid.', 422)
  }

  const details = {
    start_date: startDate,
    end_date: endDate || null,
    start_time: startTime || null,
    guest_count: guestCount,
    room_count: roomCount,
    notes: String(booking.notes || '').trim().slice(0, 2000),
    menu_items: selectedMenuItems,
    itinerary,
  }
  const { data, error } = await supabase
    .from('booking_requests')
    .insert({
      user_id: user.id,
      customer_name: user.full_name,
      customer_email: user.email,
      customer_phone: user.phone,
      kind,
      item_id: itemId,
      item_name: itemName,
      estimate_total: estimate,
      details,
      status: 'pending_approval',
      payment_status: 'unpaid',
    })
    .select('id, status, payment_status')
    .single()
  throwIfError(error)
  return data
}

export const api = {
  auth: {
    me: getCurrentUser,
    register: async (account) => {
      const email = account.email.trim().toLowerCase()
      if (ADMIN_EMAILS.has(email)) {
        throw new Error('Email ini dicadangkan untuk akun admin.')
      }
      const { data, error } = await supabase.auth.signUp({
        email,
        password: account.password,
        options: {
          data: {
            full_name: account.full_name.trim(),
            phone: account.phone.trim(),
          },
        },
      })
      throwIfError(error)
      if (!data.user) throw new Error('Supabase tidak mengembalikan akun pendaftar.')

      if (data.session) announceAuthChange()

      return { user: data.user, session: data.session }
    },
    login: async ({ email, password }) => {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      })
      throwIfError(error)
      const user = await getCurrentUser()
      announceAuthChange()
      return user
    },
    logout: async () => {
      const { error } = await supabase.auth.signOut()
      throwIfError(error)
      announceAuthChange()
    },
  },
  catalog: {
    list: async (type) => {
      validateCatalogType(type)
      const { data, error } = await supabase
        .from(type)
        .select('*')
        .order('id', { ascending: false })
      throwIfError(error)
      return data || []
    },
    create: async (type, item) => {
      await requireAdmin()
      validateCatalogType(type)
      const { data, error } = await supabase.from(type).insert(item).select('*').single()
      throwIfError(error)
      return data
    },
    update: async (type, id, item) => {
      await requireAdmin()
      validateCatalogType(type)
      const { data, error } = await supabase
        .from(type)
        .update(item)
        .eq('id', id)
        .select('*')
        .maybeSingle()
      throwIfError(error)
      if (!data) throw requestError('Data katalog tidak ditemukan atau tidak dapat diperbarui.', 404)
      return data
    },
    remove: async (type, id) => {
      await requireAdmin()
      validateCatalogType(type)
      const { data, error } = await supabase
        .from(type)
        .delete()
        .eq('id', id)
        .select('id')
        .maybeSingle()
      throwIfError(error)
      if (!data) throw requestError('Data katalog tidak ditemukan atau tidak dapat dihapus.', 404)
      return data
    },
    uploadImage: async (file) => {
      await requireAdmin()
      const extension = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'img'
      const path = `${crypto.randomUUID()}.${extension}`
      const { error } = await supabase.storage
        .from('catalog-images')
        .upload(path, file, { cacheControl: '3600', upsert: false })
      throwIfError(error)
      const { data } = supabase.storage.from('catalog-images').getPublicUrl(path)
      if (!data.publicUrl) throw new Error('URL gambar yang diunggah tidak dapat dibuat.')
      return { image_url: data.publicUrl }
    },
  },
  bookings: {
    list: async () => {
      await requireCurrentUser()
      const { data, error } = await supabase
        .from('booking_requests')
        .select('*')
        .order('created_at', { ascending: false })
      throwIfError(error)
      return data || []
    },
    create: createBooking,
    approve: async (id, { admin_note = '', final_total } = {}) => {
      await requireAdmin()
      const payload = {
        status: 'approved_unpaid',
        payment_status: 'unpaid',
        approved_at: new Date().toISOString(),
        admin_note: String(admin_note || '').trim() || null,
      }
      if (final_total !== undefined && final_total !== null && String(final_total).trim() !== '') {
        const parsed = Number(final_total)
        if (!Number.isFinite(parsed) || parsed < 0) {
          throw requestError('Harga final harus berupa angka valid minimal 0.', 422)
        }
        payload.final_total = parsed
      }
      const { data, error } = await supabase
        .from('booking_requests')
        .update(payload)
        .eq('id', id)
        .select('*')
        .maybeSingle()
      throwIfError(error)
      if (!data) throw requestError('Pesanan tidak ditemukan atau tidak dapat disetujui.', 404)
      return data
    },
    reject: async (id, { admin_note = '' } = {}) => {
      await requireAdmin()
      const { data, error } = await supabase
        .from('booking_requests')
        .update({
          status: 'rejected',
          admin_note: String(admin_note || '').trim() || null,
        })
        .eq('id', id)
        .select('*')
        .maybeSingle()
      throwIfError(error)
      if (!data) throw requestError('Pesanan tidak ditemukan atau tidak dapat ditolak.', 404)
      return data
    },
    confirmPaid: async (id, { admin_note } = {}) => {
      await requireAdmin()
      const payload = {
        status: 'paid',
        payment_status: 'paid',
        paid_at: new Date().toISOString(),
      }
      if (admin_note !== undefined) {
        payload.admin_note = String(admin_note || '').trim() || null
      }
      const { data, error } = await supabase
        .from('booking_requests')
        .update(payload)
        .eq('id', id)
        .select('*')
        .maybeSingle()
      throwIfError(error)
      if (!data) throw requestError('Pesanan tidak ditemukan atau tidak dapat dikonfirmasi lunas.', 404)
      return data
    },
    submitPayment: async (id, { payment_method, payment_channel, payment_code }) => {
      const user = await requireCurrentUser()
      const method = String(payment_method || '').trim()
      const channel = String(payment_channel || '').trim()
      const code = String(payment_code || '').trim()
      if (!method || !code || !['qris', 'ewallet', 'mbanking'].includes(channel)) {
        throw requestError('Pilih metode pembayaran yang valid terlebih dahulu.', 422)
      }
      const { data, error } = await supabase
        .from('booking_requests')
        .update({
          payment_method: method,
          payment_channel: channel,
          payment_code: code,
          payment_status: 'pending_verification',
        })
        .eq('id', id)
        .eq('user_id', user.id)
        .eq('status', 'approved_unpaid')
        .select('*')
        .maybeSingle()
      throwIfError(error)
      if (!data) {
        throw requestError(
          'Pesanan belum berstatus disetujui atau sudah berubah statusnya.',
          404
        )
      }
      return data
    },
    updateStatus: async (id, status) => {
      const user = await requireCurrentUser()
      const adminStatuses = [
        'pending_approval',
        'approved_unpaid',
        'paid',
        'rejected',
        'cancelled',
      ]
      if (user.role === 'admin') {
        if (!adminStatuses.includes(status)) throw requestError('Status permintaan tidak valid.', 422)
      } else if (status !== 'cancelled') {
        throw requestError('Status ini tidak dapat diubah oleh akun Anda.', 403)
      }

      let query = supabase.from('booking_requests').update({ status }).eq('id', id)
      if (user.role !== 'admin') {
        query = query.eq('user_id', user.id).in('status', ['pending_approval', 'pending'])
      }
      const { data, error } = await query.select('id').maybeSingle()
      throwIfError(error)
      if (!data) throw requestError('Permintaan tidak ditemukan atau statusnya sudah berubah.', 404)
      return data
    },
    subscribeToChanges: (onChange, userId = null) => {
      const uniqueId = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
      const channelName = userId
        ? `booking-requests-user-${userId}-${uniqueId}`
        : `booking-requests-all-${uniqueId}`
      const filterConfig = userId
        ? { event: '*', schema: 'public', table: 'booking_requests', filter: `user_id=eq.${userId}` }
        : { event: '*', schema: 'public', table: 'booking_requests' }

      try {
        const channel = supabase
          .channel(channelName)
          .on('postgres_changes', filterConfig, (payload) => {
            onChange(payload)
          })
          .subscribe()

        return () => {
          try {
            supabase.removeChannel(channel)
          } catch {
            // Abaikan error pembersihan channel
          }
        }
      } catch (err) {
        console.warn('Langganan realtime booking_requests tidak tersedia:', err)
        return () => {}
      }
    },
  },
  itineraries: {
    list: async () => {
      await requireCurrentUser()
      const { data, error } = await supabase
        .from('saved_itineraries')
        .select('*')
        .order('created_at', { ascending: false })
      throwIfError(error)
      return data || []
    },
    create: async (itinerary) => {
      const user = await requireCurrentUser()
      const { data, error } = await supabase
        .from('saved_itineraries')
        .insert({ ...itinerary, user_id: user.id })
        .select('id')
        .single()
      throwIfError(error)
      return data
    },
    remove: async (id) => {
      const user = await requireCurrentUser()
      const { data, error } = await supabase
        .from('saved_itineraries')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)
        .select('id')
        .maybeSingle()
      throwIfError(error)
      if (!data) throw requestError('Itinerary tidak ditemukan atau bukan milik akun ini.', 404)
      return data
    },
  },
}
