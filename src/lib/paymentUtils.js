export const formatRupiah = (amount) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0))

export function normalizeOrderStatus(status) {
  if (status === 'pending') return 'pending_approval'
  if (status === 'confirmed') return 'approved_unpaid'
  if (status === 'declined') return 'rejected'
  return status || 'pending_approval'
}

export function normalizePaymentStatus(paymentStatus, orderStatus) {
  const normalizedOrder = normalizeOrderStatus(orderStatus)
  if (normalizedOrder === 'paid') return 'paid'
  if (paymentStatus === 'pending_verification' || paymentStatus === 'paid') {
    return paymentStatus
  }
  return 'unpaid'
}

export function formatBookingCode(order) {
  const id = Number(order?.id || 0)
  return `PG-${String(id).padStart(5, '0')}`
}

export function getOrderTotal(order) {
  if (order?.final_total !== null && order?.final_total !== undefined) {
    return Number(order.final_total)
  }
  return Number(order?.estimate_total || 0)
}

export function formatDateTimeID(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function getPaymentDeadlineLabel(order) {
  const anchor = order?.approved_at || order?.created_at
  if (!anchor) return '24 jam setelah persetujuan admin'
  const date = new Date(anchor)
  if (Number.isNaN(date.getTime())) return '24 jam setelah persetujuan admin'
  date.setHours(date.getHours() + 24)
  return `${formatDateTimeID(date.toISOString())} WIB`
}

export function buildWhatsappUrl(phone, message = '') {
  const digits = String(phone || '').replace(/\D/g, '')
  if (!digits) return ''
  const normalized = digits.startsWith('0')
    ? `62${digits.slice(1)}`
    : digits.startsWith('62')
      ? digits
      : `62${digits}`
  const query = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${normalized}${query}`
}

export const KIND_LABELS = {
  hotel: 'Penginapan',
  culinary: 'Reservasi Kuliner',
  boat: 'Sewa Kapal',
  package: 'Paket Wisata',
  itinerary: 'Custom Itinerary',
}

export const ORDER_STATUS_META = {
  pending_approval: {
    label: 'Menunggu Persetujuan Admin',
    shortLabel: 'Menunggu Persetujuan',
    badgeClass: 'bg-creamToba text-deepMaroon border border-goldToba/70',
  },
  approved_unpaid: {
    label: 'Disetujui · Menunggu Pembayaran',
    shortLabel: 'Menunggu Pembayaran',
    badgeClass: 'bg-teal-50 text-tobaTeal border border-tobaTeal/40',
  },
  paid: {
    label: 'Pembayaran Lunas',
    shortLabel: 'Lunas',
    badgeClass: 'bg-emerald-50 text-emerald-800 border border-emerald-300',
  },
  rejected: {
    label: 'Ditolak Admin',
    shortLabel: 'Ditolak',
    badgeClass: 'bg-red-50 text-ulosRed border border-red-200',
  },
  cancelled: {
    label: 'Dibatalkan',
    shortLabel: 'Dibatalkan',
    badgeClass: 'bg-gray-100 text-gray-600 border border-gray-200',
  },
}

export const PAYMENT_STATUS_META = {
  unpaid: {
    label: 'Belum Dibayar',
    badgeClass: 'bg-amber-50 text-amber-800 border border-amber-200',
  },
  pending_verification: {
    label: 'Menunggu Verifikasi Admin',
    badgeClass: 'bg-sky-50 text-lakeBlue border border-tobaTeal/40',
  },
  paid: {
    label: 'Terverifikasi Lunas',
    badgeClass: 'bg-emerald-50 text-emerald-800 border border-emerald-300',
  },
}

export const PAYMENT_CATEGORIES = [
  {
    channel: 'qris',
    title: 'QRIS (Scan Instan)',
    subtitle: 'Mendukung semua aplikasi bank & e-wallet berlogo QRIS',
    methods: [
      {
        id: 'QRIS',
        name: 'QRIS All Payment',
        badge: 'Instan',
        prefix: 'QRIS',
        description: 'Scan kode QR dari BCA, BRI, Mandiri, BNI, GoPay, DANA, OVO, ShopeePay.',
        accountLabel: 'Kode Referensi QRIS',
      },
    ],
  },
  {
    channel: 'ewallet',
    title: 'E-Wallet',
    subtitle: 'Transfer cepat lewat saldo dompet digital',
    methods: [
      {
        id: 'DANA',
        name: 'DANA',
        badge: 'E-Wallet',
        prefix: '8901',
        description: 'Top up / transfer Virtual Account DANA PARAPATGO!',
        accountLabel: 'Nomor VA DANA',
      },
      {
        id: 'GoPay',
        name: 'GoPay',
        badge: 'E-Wallet',
        prefix: '8902',
        description: 'Bayar langsung via menu Bayar / Transfer Virtual Account GoPay.',
        accountLabel: 'Nomor VA GoPay',
      },
      {
        id: 'OVO',
        name: 'OVO',
        badge: 'E-Wallet',
        prefix: '8903',
        description: 'Transfer melalui aplikasi OVO ke nomor Virtual Account PARAPATGO!.',
        accountLabel: 'Nomor VA OVO',
      },
    ],
  },
  {
    channel: 'mbanking',
    title: 'M-Banking / Transfer Virtual Account',
    subtitle: 'Virtual Account bank nasional & transfer antar bank',
    methods: [
      {
        id: 'BRI',
        name: 'BRI (BRImo / VA BRI)',
        badge: 'BRIVA',
        prefix: '8802',
        description: 'Pembayaran via menu BRIVA di aplikasi BRImo atau ATM BRI.',
        accountLabel: 'Nomor BRIVA',
      },
      {
        id: 'BNI',
        name: 'BNI (BNI Mobile / VA BNI)',
        badge: 'VA BNI',
        prefix: '8803',
        description: 'Pembayaran via menu Virtual Account Billing di BNI Mobile / wondr.',
        accountLabel: 'Nomor Virtual Account BNI',
      },
      {
        id: 'Mandiri',
        name: "Mandiri (Livin' by Mandiri / VA Mandiri)",
        badge: 'VA Mandiri',
        prefix: '8804',
        description: "Pembayaran via menu Bayar > Multi Payment di Livin' by Mandiri.",
        accountLabel: 'Nomor VA Mandiri',
      },
      {
        id: 'BCA',
        name: 'BCA (myBCA / BCA Mobile / VA BCA)',
        badge: 'VA BCA',
        prefix: '8801',
        description: 'Pembayaran via menu m-Transfer > BCA Virtual Account di myBCA / BCA Mobile.',
        accountLabel: 'Nomor BCA Virtual Account',
      },
      {
        id: 'Bank Lainnya',
        name: 'Bank Lainnya (Transfer Antar Bank)',
        badge: 'BI-FAST / ATM',
        prefix: '8809',
        description: 'Transfer antar bank (BI-FAST / Realtime Online) ke rekening escrow PARAPATGO!.',
        accountLabel: 'Nomor Rekening Tujuan (Bank Mandiri / Escrow)',
      },
    ],
  },
]

export function findPaymentMethod(methodId) {
  for (const category of PAYMENT_CATEGORIES) {
    const match = category.methods.find((method) => method.id === methodId)
    if (match) return { ...match, channel: category.channel, categoryTitle: category.title }
  }
  return null
}

function deterministicDigits(seedText, length = 6) {
  let hash = 2166136261
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const positive = Math.abs(hash >>> 0)
  return String(positive).padStart(length, '0').slice(-length)
}

export function generatePaymentCode(order, methodId) {
  const method = findPaymentMethod(methodId)
  const orderId = Number(order?.id || 0)
  const suffix = deterministicDigits(`${orderId}:${order?.created_at || ''}:${methodId}`, 6)

  if (!method || method.channel === 'qris') {
    return `QRIS-PG${String(orderId).padStart(5, '0')}-${suffix.slice(0, 4)}`
  }

  const paddedOrder = String(orderId).padStart(6, '0').slice(-6)
  return `${method.prefix}${paddedOrder}${suffix}`
}

export function formatPaymentCodeDisplay(code) {
  const raw = String(code || '').trim()
  if (!raw) return '-'
  if (!/^\d+$/.test(raw)) return raw
  return raw.replace(/(\d{4})(?=\d)/g, '$1 ')
}

export function buildQrisPayload(order, total, paymentCode) {
  const code = formatBookingCode(order)
  const amount = Math.max(0, Math.round(Number(total || 0)))
  return [
    '000201010212',
    '26590016ID.CO.PARAPATGO',
    `0118936009140000${String(order?.id || 0).padStart(5, '0')}`,
    '520447225303360',
    `54${String(String(amount).length).padStart(2, '0')}${amount}`,
    '5802ID',
    '5910PARAPATGO!',
    '6007PARAPAT',
    `622405${String(code.length).padStart(2, '0')}${code}07${String(paymentCode.length).padStart(2, '0')}${paymentCode}`,
    '6304TOBA',
  ].join('')
}

export function buildEVoucherPayload(order) {
  const code = formatBookingCode(order)
  const total = getOrderTotal(order)
  return JSON.stringify({
    issuer: 'PARAPATGO!',
    voucher: code,
    order_id: order?.id,
    service: order?.item_name,
    kind: order?.kind,
    customer: order?.customer_name,
    date: order?.details?.start_date || null,
    guests: order?.details?.guest_count || 1,
    total,
    status: 'PAID',
    paid_at: order?.paid_at || null,
  })
}

export function getPaymentInstructions(methodId, paymentCode, amountFormatted) {
  const displayCode = formatPaymentCodeDisplay(paymentCode)
  if (methodId === 'QRIS') {
    return [
      'Buka aplikasi mobile banking atau e-wallet (BCA, BRI, Mandiri, BNI, GoPay, DANA, OVO, dll).',
      'Pilih menu Scan / Bayar QRIS dan arahkan kamera ke QR Code PARAPATGO! di samping.',
      `Pastikan nama penerima "PARAPATGO! Danau Toba" dan nominal ${amountFormatted} sudah sesuai.`,
      'Selesaikan transaksi, lalu tekan tombol "Saya Sudah Bayar" di bawah.',
    ]
  }

  if (methodId === 'DANA' || methodId === 'GoPay' || methodId === 'OVO') {
    return [
      `Buka aplikasi ${methodId} di ponsel Anda.`,
      `Pilih menu Kirim / Transfer ke Virtual Account atau Top Up / Bayar Tagihan, lalu masukkan nomor ${displayCode}.`,
      `Masukkan atau konfirmasi nominal pembayaran tepat sebesar ${amountFormatted}.`,
      'Setelah pembayaran berhasil, klik tombol "Saya Sudah Bayar" untuk verifikasi admin.',
    ]
  }

  if (methodId === 'Bank Lainnya') {
    return [
      'Buka aplikasi m-banking bank Anda atau ATM terdekat dan pilih menu Transfer Antar Bank (BI-FAST / Online).',
      `Pilih bank tujuan Bank Mandiri (Escrow PARAPATGO!) dengan nomor rekening ${displayCode}.`,
      `Masukkan nominal tepat sebesar ${amountFormatted} dan cantumkan kode booking pada berita transfer.`,
      'Setelah transfer berhasil, klik tombol "Saya Sudah Bayar" agar admin segera memverifikasi.',
    ]
  }

  return [
    `Buka aplikasi ${methodId === 'BRI' ? 'BRImo' : methodId === 'BNI' ? 'BNI Mobile Banking' : methodId === 'Mandiri' ? "Livin' by Mandiri" : 'myBCA / BCA Mobile'}.`,
    `Pilih menu Pembayaran / Transfer Virtual Account dan masukkan nomor VA ${displayCode}.`,
    `Periksa rincian tagihan PARAPATGO! sebesar ${amountFormatted} lalu konfirmasi dengan PIN Anda.`,
    'Setelah transaksi berhasil, tekan tombol "Saya Sudah Bayar" di bawah.',
  ]
}
