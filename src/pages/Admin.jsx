import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Anchor,
  Building2,
  Compass,
  Database,
  ImagePlus,
  Package,
  PlusCircle,
  ShieldAlert,
  Trash2,
  Utensils,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

const ADMIN_EMAIL = 'admin@parapatgo.id'
const STORAGE_BUCKET = 'catalog-images'

const TABS = [
  { id: 'hotels', label: 'Hotel', icon: Building2 },
  { id: 'destinations', label: 'Destinasi', icon: Compass },
  { id: 'culinaries', label: 'Kuliner', icon: Utensils },
  { id: 'boats', label: 'Sewa Kapal', icon: Anchor },
  { id: 'tour_packages', label: 'Paket Wisata', icon: Package },
]

const INITIAL_FORMS = {
  hotels: {
    name: '',
    area_tag: 'Tepi Danau',
    location_label: 'Parapat, Danau Toba',
    price_per_night: '',
    rating: '4.7',
    facilities: 'WiFi, Balkon Danau, Sarapan',
  },
  destinations: {
    name: '',
    category: 'Pantai & Danau',
    area_label: 'Parapat',
    ticket_price: '0',
    description: '',
  },
  culinaries: {
    name: '',
    spot_name: '',
    area_label: 'Parapat',
    price_estimate: '',
    is_halal: true,
    description: '',
  },
  boats: {
    name: '',
    boat_type: 'Kapal Wisata Danau',
    departure_port: 'Pelabuhan Tiga Raja',
    capacity: '15',
    price_per_trip: '',
    duration_label: '2 - 3 Jam',
    facilities: 'Jaket pelampung, Pemandu lokal',
    description: '',
  },
  tour_packages: {
    title: '',
    tier_badge: 'Paket Hemat',
    duration_label: '2 Hari 1 Malam',
    price_per_person: '',
    highlights: 'Tiket destinasi, Kapal danau, Makan siang',
    description: '',
  },
}

const formatRupiah = (amount) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0))

const splitCommaList = (val) =>
  String(val || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

export default function Admin() {
  const [user, setUser] = useState(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [activeTab, setActiveTab] = useState('hotels')
  const [forms, setForms] = useState(INITIAL_FORMS)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [records, setRecords] = useState([])
  const [loadingList, setLoadingList] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data?.user ?? null)
      setAuthChecked(true)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setAuthChecked(true)
    })

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!imageFile) {
      setImagePreview('')
      return
    }
    const objectUrl = URL.createObjectURL(imageFile)
    setImagePreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [imageFile])

  async function fetchTableData(tableName) {
    setLoadingList(true)
    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .order('id', { ascending: false })

    if (!error && data) {
      setRecords(data)
    } else {
      setRecords([])
    }
    setLoadingList(false)
  }

  useEffect(() => {
    fetchTableData(activeTab)
    setFeedback({ type: '', message: '' })
    setImageFile(null)
  }, [activeTab])

  const isAdmin = (user?.email || '').toLowerCase() === ADMIN_EMAIL

  function handleFieldChange(field, value) {
    setForms((prev) => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        [field]: value,
      },
    }))
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0] || null
    if (!file) {
      setImageFile(null)
      return
    }
    if (!file.type.startsWith('image/')) {
      setFeedback({
        type: 'error',
        message: 'File yang dipilih harus berupa gambar (JPG, PNG, WEBP, dll).',
      })
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setFeedback({
        type: 'error',
        message: 'Ukuran gambar maksimal 5 MB.',
      })
      return
    }
    setFeedback({ type: '', message: '' })
    setImageFile(file)
  }

  async function uploadCatalogImage(file, tableName) {
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
    const filePath = `${tableName}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      })

    if (uploadError) {
      throw new Error(`Gagal mengunggah gambar: ${uploadError.message}`)
    }

    const { data: publicUrlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath)

    return publicUrlData?.publicUrl || null
  }

  function buildPayload(tableName, currentForm, uploadedImageUrl) {
    if (tableName === 'hotels') {
      const areaValue = currentForm.area_tag.trim() || 'Parapat'
      return {
        name: currentForm.name.trim(),
        area: areaValue,
        area_tag: areaValue,
        location_label: currentForm.location_label.trim(),
        price_per_night: Number(currentForm.price_per_night || 0),
        rating: Number(currentForm.rating || 4.5),
        facilities: splitCommaList(currentForm.facilities),
        image_url: uploadedImageUrl,
      }
    }

    if (tableName === 'destinations') {
      return {
        name: currentForm.name.trim(),
        category: currentForm.category.trim(),
        area_label: currentForm.area_label.trim(),
        ticket_price: Number(currentForm.ticket_price || 0),
        image_url: uploadedImageUrl,
        description: currentForm.description.trim(),
      }
    }

    if (tableName === 'culinaries') {
      return {
        name: currentForm.name.trim(),
        spot_name: currentForm.spot_name.trim(),
        area_label: currentForm.area_label.trim(),
        price_estimate: Number(currentForm.price_estimate || 0),
        is_halal: Boolean(currentForm.is_halal),
        image_url: uploadedImageUrl,
        description: currentForm.description.trim(),
      }
    }

    if (tableName === 'boats') {
      return {
        name: currentForm.name.trim(),
        boat_type: currentForm.boat_type.trim(),
        departure_port: currentForm.departure_port.trim(),
        capacity: Math.max(1, Number(currentForm.capacity || 1)),
        price_per_trip: Number(currentForm.price_per_trip || 0),
        duration_label: currentForm.duration_label.trim(),
        facilities: splitCommaList(currentForm.facilities),
        image_url: uploadedImageUrl,
        description: currentForm.description.trim(),
      }
    }

    const packageTypeValue = currentForm.tier_badge.trim() || 'Paket Hemat'
    return {
      title: currentForm.title.trim(),
      package_type: packageTypeValue,
      tier_badge: packageTypeValue,
      duration_label: currentForm.duration_label.trim(),
      price_per_person: Number(currentForm.price_per_person || 0),
      highlights: splitCommaList(currentForm.highlights),
      image_url: uploadedImageUrl,
      description: currentForm.description.trim(),
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFeedback({ type: '', message: '' })

    if (!isAdmin) {
      setFeedback({
        type: 'error',
        message: 'Hanya akun admin yang diizinkan menambah data katalog.',
      })
      return
    }

    setSubmitting(true)
    try {
      let uploadedImageUrl = null
      if (imageFile) {
        uploadedImageUrl = await uploadCatalogImage(imageFile, activeTab)
      }

      const payload = buildPayload(activeTab, forms[activeTab], uploadedImageUrl)
      const { error } = await supabase.from(activeTab).insert(payload)

      if (error) {
        throw new Error(`Gagal menyimpan data: ${error.message}`)
      }

      setForms((prev) => ({
        ...prev,
        [activeTab]: INITIAL_FORMS[activeTab],
      }))
      setImageFile(null)
      setFeedback({
        type: 'success',
        message: 'Data dan gambar berhasil disimpan ke Supabase.',
      })
      fetchTableData(activeTab)
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Terjadi kesalahan saat menyimpan data.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id) {
    if (!isAdmin) return
    const { error } = await supabase.from(activeTab).delete().eq('id', id)
    if (error) {
      setFeedback({
        type: 'error',
        message: `Gagal menghapus data: ${error.message}`,
      })
      return
    }
    setFeedback({
      type: 'success',
      message: `Data #${id} berhasil dihapus.`,
    })
    fetchTableData(activeTab)
  }

  if (authChecked && !isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 text-center">
          <ShieldAlert className="w-9 h-9 text-ulosRed mx-auto mb-2" />
          <h1 className="font-heading text-xl font-extrabold text-charcoalToba">
            Akses Khusus Admin
          </h1>
          <p className="text-xs text-gray-600 mt-1.5">
            Halaman ini hanya dapat diakses menggunakan akun admin ({ADMIN_EMAIL}) melalui halaman Masuk.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl bg-ulosRed hover:bg-deepMaroon text-white text-xs font-semibold"
            >
              Masuk sebagai Admin
            </Link>
            <Link
              to="/"
              className="px-4 py-2 rounded-xl border border-gray-200 text-charcoalToba text-xs font-semibold"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const form = forms[activeTab]

  function getRecordTitle(item) {
    return item.name || item.title || `Item #${item.id}`
  }

  function getRecordSubtitle(item) {
    if (activeTab === 'hotels') {
      return `${item.area_tag || item.area || '-'} · ${item.location_label || '-'} · ${formatRupiah(item.price_per_night)}/malam`
    }
    if (activeTab === 'destinations') {
      return `${item.category || '-'} · ${item.area_label || '-'} · Tiket ${
        Number(item.ticket_price) > 0 ? formatRupiah(item.ticket_price) : 'Gratis'
      }`
    }
    if (activeTab === 'culinaries') {
      return `${item.spot_name || '-'} · ${item.area_label || '-'} · ${
        item.is_halal ? 'Halal' : 'Umum'
      } · ~${formatRupiah(item.price_estimate)}`
    }
    if (activeTab === 'boats') {
      return `${item.boat_type || '-'} · ${item.departure_port || '-'} · Kap. ${
        item.capacity || 0
      } org · ${formatRupiah(item.price_per_trip)}/trip`
    }
    return `${item.tier_badge || item.package_type || '-'} · ${item.duration_label || '-'} · ${formatRupiah(
      item.price_per_person
    )}/org`
  }

  return (
    <div>
      {/* Header */}
      <div className="bg-charcoalToba text-white gorga-bg py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-[11px] font-bold tracking-widest uppercase text-goldToba">
            MANAJEMEN KATALOG PARAPATGO!
          </span>
          <h1 className="font-heading text-3xl font-extrabold mt-1">
            Panel Input & Kelola Data Wisata
          </h1>
          <p className="text-sm text-gray-300 mt-1">
            Unggah foto langsung dari perangkat dan kelola katalog hotel, destinasi, kuliner, kapal, serta paket wisata.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                  active
                    ? 'bg-ulosRed text-white shadow-sm'
                    : 'bg-white text-charcoalToba border border-gray-200 hover:border-ulosRed'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Form Input */}
          <div className="lg:col-span-6">
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                <PlusCircle className="w-4 h-4 text-ulosRed" />
                <h2 className="font-heading font-extrabold text-base text-charcoalToba">
                  Tambah Data — {TABS.find((t) => t.id === activeTab)?.label}
                </h2>
              </div>

              {feedback.message && (
                <div
                  className={`rounded-xl p-3 text-xs border ${
                    feedback.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-700'
                  }`}
                >
                  {feedback.message}
                </div>
              )}

              {activeTab === 'hotels' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-charcoalToba mb-1">Nama Hotel</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      placeholder="Contoh: Pesona Danau Resort"
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Kawasan</label>
                      <select
                        value={form.area_tag}
                        onChange={(e) => handleFieldChange('area_tag', e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      >
                        <option value="Tepi Danau">Tepi Danau</option>
                        <option value="Pusat Parapat">Pusat Parapat</option>
                        <option value="Perbukitan">Perbukitan</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Harga / Malam (Rp)</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={form.price_per_night}
                        onChange={(e) => handleFieldChange('price_per_night', e.target.value)}
                        placeholder="550000"
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Lokasi</label>
                      <input
                        type="text"
                        required
                        value={form.location_label}
                        onChange={(e) => handleFieldChange('location_label', e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Rating</label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="5"
                        value={form.rating}
                        onChange={(e) => handleFieldChange('rating', e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-charcoalToba mb-1">
                      Fasilitas (pisahkan dengan koma)
                    </label>
                    <input
                      type="text"
                      value={form.facilities}
                      onChange={(e) => handleFieldChange('facilities', e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                    />
                  </div>
                </>
              )}

              {activeTab === 'destinations' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-charcoalToba mb-1">Nama Destinasi</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      placeholder="Contoh: Pantai Bebas Parapat"
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Kategori</label>
                      <input
                        type="text"
                        required
                        value={form.category}
                        onChange={(e) => handleFieldChange('category', e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Area</label>
                      <input
                        type="text"
                        required
                        value={form.area_label}
                        onChange={(e) => handleFieldChange('area_label', e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Tiket Masuk (Rp)</label>
                      <input
                        type="number"
                        min="0"
                        value={form.ticket_price}
                        onChange={(e) => handleFieldChange('ticket_price', e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-charcoalToba mb-1">Deskripsi</label>
                    <textarea
                      rows="3"
                      value={form.description}
                      onChange={(e) => handleFieldChange('description', e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                    />
                  </div>
                </>
              )}

              {activeTab === 'culinaries' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Nama Kuliner</label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        placeholder="Contoh: Ikan Mas Arsik"
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Nama Rumah Makan / Spot</label>
                      <input
                        type="text"
                        required
                        value={form.spot_name}
                        onChange={(e) => handleFieldChange('spot_name', e.target.value)}
                        placeholder="Contoh: Rumah Makan Toba Asri"
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Area</label>
                      <input
                        type="text"
                        required
                        value={form.area_label}
                        onChange={(e) => handleFieldChange('area_label', e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Perkiraan Harga (Rp)</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={form.price_estimate}
                        onChange={(e) => handleFieldChange('price_estimate', e.target.value)}
                        placeholder="45000"
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      />
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-charcoalToba">
                    <input
                      type="checkbox"
                      checked={Boolean(form.is_halal)}
                      onChange={(e) => handleFieldChange('is_halal', e.target.checked)}
                      className="w-4 h-4 accent-tobaTeal"
                    />
                    <span>Tersedia / Bersertifikat Halal</span>
                  </label>
                  <div>
                    <label className="block text-xs font-bold text-charcoalToba mb-1">Deskripsi</label>
                    <textarea
                      rows="2"
                      value={form.description}
                      onChange={(e) => handleFieldChange('description', e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                    />
                  </div>
                </>
              )}

              {activeTab === 'boats' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-charcoalToba mb-1">Nama Kapal</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      placeholder="Contoh: Kapal Wisata Toba Bahari"
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Jenis Kapal</label>
                      <select
                        value={form.boat_type}
                        onChange={(e) => handleFieldChange('boat_type', e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      >
                        <option value="Kapal Wisata Danau">Kapal Wisata Danau</option>
                        <option value="Speedboat">Speedboat</option>
                        <option value="Ferry / Charter">Ferry / Charter</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Pelabuhan Keberangkatan</label>
                      <input
                        type="text"
                        required
                        value={form.departure_port}
                        onChange={(e) => handleFieldChange('departure_port', e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Kapasitas (Org)</label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={form.capacity}
                        onChange={(e) => handleFieldChange('capacity', e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Tarif / Trip (Rp)</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={form.price_per_trip}
                        onChange={(e) => handleFieldChange('price_per_trip', e.target.value)}
                        placeholder="850000"
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Durasi</label>
                      <input
                        type="text"
                        value={form.duration_label}
                        onChange={(e) => handleFieldChange('duration_label', e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-charcoalToba mb-1">
                      Fasilitas (pisahkan dengan koma)
                    </label>
                    <input
                      type="text"
                      value={form.facilities}
                      onChange={(e) => handleFieldChange('facilities', e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-charcoalToba mb-1">Deskripsi</label>
                    <textarea
                      rows="2"
                      value={form.description}
                      onChange={(e) => handleFieldChange('description', e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                    />
                  </div>
                </>
              )}

              {activeTab === 'tour_packages' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-charcoalToba mb-1">Judul Paket Wisata</label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => handleFieldChange('title', e.target.value)}
                      placeholder="Contoh: Eksplor Parapat & Danau Toba 2D1N"
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Tingkatan Paket</label>
                      <select
                        value={form.tier_badge}
                        onChange={(e) => handleFieldChange('tier_badge', e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      >
                        <option value="Paket Hemat">Paket Hemat</option>
                        <option value="Paket Komplit">Paket Komplit</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Durasi</label>
                      <input
                        type="text"
                        required
                        value={form.duration_label}
                        onChange={(e) => handleFieldChange('duration_label', e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-charcoalToba mb-1">Harga / Orang (Rp)</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={form.price_per_person}
                        onChange={(e) => handleFieldChange('price_per_person', e.target.value)}
                        placeholder="450000"
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-charcoalToba mb-1">
                      Poin Unggulan (pisahkan dengan koma)
                    </label>
                    <input
                      type="text"
                      value={form.highlights}
                      onChange={(e) => handleFieldChange('highlights', e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-charcoalToba mb-1">Deskripsi</label>
                    <textarea
                      rows="2"
                      value={form.description}
                      onChange={(e) => handleFieldChange('description', e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-warmGray"
                    />
                  </div>
                </>
              )}

              {/* Upload File Gambar dari Perangkat */}
              <div>
                <label className="block text-xs font-bold text-charcoalToba mb-1">
                  Unggah Foto / Gambar (Dari Perangkat)
                </label>
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 hover:border-ulosRed rounded-xl p-4 bg-warmGray/60 cursor-pointer transition text-center">
                  <ImagePlus className="w-6 h-6 text-ulosRed mb-1.5" />
                  <span className="text-xs font-semibold text-charcoalToba">
                    {imageFile ? imageFile.name : 'Pilih file gambar dari komputer / HP'}
                  </span>
                  <span className="text-[11px] text-gray-500 mt-0.5">
                    JPG, PNG, WEBP · Maksimal 5 MB
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {imagePreview && (
                  <div className="mt-3 relative rounded-xl overflow-hidden border border-gray-200">
                    <img
                      src={imagePreview}
                      alt="Pratinjau gambar"
                      className="w-full h-44 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setImageFile(null)}
                      className="mt-2 w-full py-1.5 text-xs font-semibold text-ulosRed hover:underline"
                    >
                      Hapus gambar terpilih
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-ulosRed hover:bg-deepMaroon disabled:opacity-60 text-white font-semibold text-sm transition shadow-sm"
              >
                {submitting ? 'Mengunggah & Menyimpan...' : 'Simpan ke Supabase'}
              </button>
            </form>
          </div>

          {/* Existing Data List */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-tobaTeal" />
                  <h2 className="font-heading font-extrabold text-base text-charcoalToba">
                    Data Tersimpan ({records.length})
                  </h2>
                </div>
              </div>

              {loadingList ? (
                <p className="text-xs text-gray-500">Memuat data...</p>
              ) : records.length === 0 ? (
                <p className="text-xs text-gray-500">Belum ada data pada tabel ini.</p>
              ) : (
                <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
                  {records.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl border border-gray-200 bg-warmGray/60 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.image_url && (
                          <img
                            src={item.image_url}
                            alt={getRecordTitle(item)}
                            className="w-12 h-12 rounded-lg object-cover shrink-0 border border-gray-200"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-charcoalToba truncate">
                            #{item.id} · {getRecordTitle(item)}
                          </div>
                          <div className="text-[11px] text-gray-600 mt-0.5">
                            {getRecordSubtitle(item)}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        title="Hapus data"
                        className="p-2 rounded-lg text-gray-500 hover:text-ulosRed hover:bg-white transition shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}