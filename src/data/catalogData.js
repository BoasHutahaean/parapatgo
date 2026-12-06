export const PARAPATGO_LOGO_SVG = `
<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
  <defs>
    <radialGradient id="sunGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FFF3D8"/>
      <stop offset="65%" stop-color="#E5B64A"/>
      <stop offset="100%" stop-color="#D49B2A"/>
    </radialGradient>
    <path id="topArc" d="M 32,100 A 68,68 0 1,1 168,100" />
    <path id="botArc" d="M 28,105 A 72,72 0 0,0 172,105" />
  </defs>
  <!-- Outer Maroon & Red Ring -->
  <circle cx="100" cy="100" r="98" fill="#7E142B" stroke="#E5B64A" stroke-width="3"/>
  <circle cx="100" cy="100" r="91" fill="#C8203A" stroke="#E5B64A" stroke-width="2"/>
  <!-- Cream Beads Ring -->
  <circle cx="100" cy="100" r="85" fill="none" stroke="#FFF3D8" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round"/>
  <!-- Inner Teal Sky -->
  <circle cx="100" cy="100" r="60" fill="#168C91" stroke="#E5B64A" stroke-width="2.5"/>
  <!-- Sunburst Rays -->
  <g stroke="#29A3A8" stroke-width="4" opacity="0.55">
    <line x1="100" y1="88" x2="100" y2="42"/>
    <line x1="100" y1="88" x2="65" y2="50"/>
    <line x1="100" y1="88" x2="135" y2="50"/>
    <line x1="100" y1="88" x2="46" y2="74"/>
    <line x1="100" y1="88" x2="154" y2="74"/>
  </g>
  <!-- Rising Sun -->
  <circle cx="100" cy="88" r="24" fill="url(#sunGrad)"/>
  <!-- Birds -->
  <path d="M62 64 Q66 60 70 64 Q74 60 78 64" fill="none" stroke="#242326" stroke-width="2" stroke-linecap="round"/>
  <path d="M126 62 Q130 58 134 62 Q138 58 142 62" fill="none" stroke="#242326" stroke-width="2" stroke-linecap="round"/>
  <!-- Lake Water -->
  <path d="M41 108 Q100 98 159 108 A 60,60 0 0,1 41,108 Z" fill="#0D6174"/>
  <path d="M44 126 Q75 120 100 126 T156 126 A 60,60 0 0,1 44,126 Z" fill="#5BC0BE"/>
  <!-- Ulos Black & Gold Zigzag Bottom -->
  <path d="M52 138 L148 138 A 60,60 0 0,1 52,138 Z" fill="#242326"/>
  <polyline points="56,142 66,136 76,142 86,136 96,142 106,136 116,142 126,136 136,142 144,136" fill="none" stroke="#E5B64A" stroke-width="2.2"/>
  <!-- Rumah Bolon Roof -->
  <path d="M56 72 Q100 108 144 72 L134 96 Q100 116 66 96 Z" fill="#C8203A" stroke="#7E142B" stroke-width="2"/>
  <path d="M62 78 Q100 108 138 78" fill="none" stroke="#E5B64A" stroke-width="2" stroke-dasharray="4 3"/>
  <!-- Rumah Bolon Body & 3 Gorga Circles -->
  <rect x="74" y="102" width="52" height="22" rx="3" fill="#E5B64A" stroke="#7E142B" stroke-width="1.5"/>
  <circle cx="84" cy="113" r="5" fill="#C8203A" stroke="#7E142B" stroke-width="1"/>
  <circle cx="100" cy="113" r="5" fill="#C8203A" stroke="#7E142B" stroke-width="1"/>
  <circle cx="116" cy="113" r="5" fill="#C8203A" stroke="#7E142B" stroke-width="1"/>
  <!-- Pillars -->
  <rect x="78" y="124" width="4" height="12" fill="#7E142B"/>
  <rect x="98" y="124" width="4" height="12" fill="#7E142B"/>
  <rect x="118" y="124" width="4" height="12" fill="#7E142B"/>
  <!-- Sailboat -->
  <polygon points="135,127 148,127 145,133 137,133" fill="#7E142B"/>
  <polygon points="141,114 141,126 149,126" fill="#FFF3D8"/>
  <!-- Gold Diamonds -->
  <polygon points="24,100 29,95 34,100 29,105" fill="#E5B64A"/>
  <polygon points="166,100 171,95 176,100 171,105" fill="#E5B64A"/>
  <!-- Brand Text -->
  <text fill="#FFF3D8" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="18.5" letter-spacing="1.2">
    <textPath href="#topArc" startOffset="50%" text-anchor="middle">PARAPAT GO!</textPath>
  </text>
  <text fill="#E5B64A" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="10.2" letter-spacing="0.8">
    <textPath href="#botArc" startOffset="50%" text-anchor="middle">LIBURAN TOBA • SATU PESANAN</textPath>
  </text>
</svg>
`

const LOCAL_PRODUCT_IMAGES = import.meta.glob(
  ['../../hotel/*', '../../kuliner/*', '../../sewa kapal/*', '../../wisata/*'],
  { eager: true, import: 'default', query: '?url' }
)

function localProductImage(folder, filename) {
  const imagePath = `../../${folder}/${filename}`
  const image = LOCAL_PRODUCT_IMAGES[imagePath]

  if (typeof image !== 'string') {
    throw new Error(`Gambar katalog tidak ditemukan: ${imagePath}`)
  }

  return image
}

export const HOTELS = [
  {
    id: 1,
    name: "Niagara Parapat",
    area: "Parapat",
    address: "Jl. Pembangunan No.1, Parapat, Kec. Girsang Sipangan Bolon, Kabupaten Simalungun, Sumatera Utara 21174",
    priceMin: 490000,
    image: localProductImage('hotel', 'Niagara-Hotel-Parapat.png'),
    facilities: ["Kolam renang", "Restoran", "Hot bathtub", "Playground", "Flying fox", "Lapangan tenis & basket", "Jogging track", "Concierge", "Parkir"],
    rooms: [
      { name: "Deluxe Twin / King (Garden / Hill View)", price: 490000, range: "Rp490.000–Rp650.000/malam" },
      { name: "Deluxe Lake View", price: 650000, range: "Rp650.000–Rp800.000/malam" },
      { name: "Junior Suite", price: 950000, range: "Rp950.000–Rp1.200.000/malam" },
      { name: "Niagara Suite / Executive Suite", price: 1300000, range: "Rp1.300.000–Rp1.600.000+/malam" }
    ]
  },
  {
    id: 2,
    name: "KHAS Parapat Hotel",
    area: "Parapat",
    address: "Jl. Marihat No.1, Danau Toba, Kec. Girsang Sipangan Bolon, Kabupaten Simalungun, Sumatera Utara 21174",
    priceMin: 692892,
    image: localProductImage('hotel', 'Khas-Hotel.png'),
    facilities: ["Lake view", "Restoran", "Wi-Fi", "Parkir", "Sarapan", "Bar & Lounge", "Ruang pijat"],
    rooms: [
      { name: "Superior New", price: 692892, range: "±Rp692.892/malam" },
      { name: "Family Room", price: 750000, range: "Rp750.000–Rp900.000/malam" },
      { name: "Deluxe Room", price: 850000, range: "±Rp850.000/malam" },
      { name: "Junior Suite", price: 1100000, range: "±Rp1.100.000/malam" },
      { name: "Teratai Suite (Private Pool)", price: 1500000, range: "±Rp1.500.000/malam" },
      { name: "President Suite", price: 1800000, range: "±Rp1.800.000/malam" }
    ]
  },
  {
    id: 3,
    name: "The Parapat View Hotel",
    area: "Parapat",
    address: "Jl. Sidaha Pinto No.7, Kec. Girsang Sipangan Bolon, Kabupaten Simalungun, Sumatera Utara 21174",
    priceMin: 550000,
    image: localProductImage('hotel', 'The-Parapat-View-Hotel.jpg'),
    facilities: ["Kolam renang", "Lake view", "Restoran", "Wi-Fi", "Laundry", "Airport transfer", "Sewa sepeda"],
    rooms: [
      { name: "Superior Room", price: 550000, range: "Rp550.000–Rp650.000/malam" },
      { name: "Deluxe Lake View", price: 680000, range: "Rp680.000–Rp850.000/malam" },
      { name: "Family Room / Suite", price: 950000, range: "Rp950.000–Rp1.200.000/malam" }
    ]
  },
  {
    id: 4,
    name: "Bobocabin Patra Parapat, Toba",
    area: "Sibaganding",
    address: "Jl. Pertamina Siuhan Danau Toba, Sibaganding, Kec. Girsang Sipangan Bolon, Kabupaten Simalungun, Sumatera Utara 21174",
    priceMin: 1100000,
    image: localProductImage('hotel', 'Bobocabin Patra Parapat.jpg'),
    facilities: ["Wi-Fi", "Kolam renang", "Restoran", "Parkir", "BBQ / Fire pit", "Smart Cabin", "Resepsionis 24 jam"],
    rooms: [
      { name: "Standard / Deluxe Smart Cabin", price: 1100000, range: "Rp1.100.000–Rp1.500.000+/malam" }
    ]
  },
  {
    id: 5,
    name: "Grand Tamaro Hotel",
    area: "Tiga Raja",
    address: "Jalan TPR Sinaga No.29, Tiga Raja, Kec. Girsang Sipangan Bolon, Kabupaten Simalungun, Sumatera Utara 21174",
    priceMin: 370000,
    image: localProductImage('hotel', 'Grand Tamaro Hotel.jpg'),
    facilities: ["Kolam renang", "Restoran", "Parkir", "Lake view", "Kafe & Karaoke", "Balkon pribadi"],
    rooms: [
      { name: "Superior / Standard Room", price: 370000, range: "Rp370.000–Rp480.000/malam" },
      { name: "Deluxe Room (Balkon & Lake View)", price: 500000, range: "Rp500.000–Rp650.000/malam" },
      { name: "Family Room", price: 750000, range: "Rp750.000–Rp900.000/malam" },
      { name: "Suite Room", price: 950000, range: "Rp950.000–Rp1.100.000+/malam" }
    ]
  },
  {
    id: 6,
    name: "Pandu Lakeside Hotel",
    area: "Tiga Raja",
    address: "Jl. Kol. TPR Sinaga No.12, Tiga Raja, Kec. Girsang Sipangan Bolon, Kabupaten Simalungun, Sumatera Utara 21174",
    priceMin: 240000,
    image: localProductImage('hotel', 'Pandu Lakeside Hotel.jpg'),
    facilities: ["Restoran", "Sarapan", "Lake view", "Pantai pribadi", "Lobby bar", "Tenis meja"],
    rooms: [
      { name: "Standard Room", price: 240000, range: "Rp240.000–Rp320.000/malam" },
      { name: "Superior Room", price: 350000, range: "Rp350.000–Rp450.000/malam" },
      { name: "Deluxe Lake View", price: 480000, range: "Rp480.000–Rp580.000/malam" },
      { name: "Family Room", price: 600000, range: "Rp600.000–Rp750.000/malam" }
    ]
  },
  {
    id: 7,
    name: "Hotel Danau Toba International",
    area: "Tiga Raja",
    address: "Jalan Talun Sungkit No.17, Tiga Raja, Kec. Girsang Sipangan Bolon, Kabupaten Simalungun, Sumatera Utara 21174",
    priceMin: 150000,
    image: localProductImage('hotel', 'Hotel Danau Toba International.jpg'),
    facilities: ["Restoran", "Parkir", "Lake view", "Dekat pelabuhan wisata"],
    rooms: [
      { name: "Standard Room", price: 150000, range: "Rp150.000–Rp250.000/malam" },
      { name: "Superior Room", price: 280000, range: "Rp280.000–Rp380.000/malam" },
      { name: "Deluxe Lake View", price: 400000, range: "Rp400.000–Rp500.000/malam" },
      { name: "Suite / Family Room", price: 520000, range: "Rp520.000–Rp650.000/malam" }
    ]
  },
  {
    id: 8,
    name: "Danau Toba International Cottage Parapat",
    area: "Tiga Raja",
    address: "Jalan Kpt. Karmel Napitupulu 21174, Tiga Raja, Sumatera Utara",
    priceMin: 290000,
    image: localProductImage('hotel', 'Danau Toba International Cottage Parapat.jpg'),
    facilities: ["Kolam renang", "Restoran", "Lake view", "Teras danau"],
    rooms: [
      { name: "Cottage Standard", price: 290000, range: "Rp290.000–Rp360.000/malam" }
    ]
  },
  {
    id: 9,
    name: "Urbanview Gapura Hotel Parapat",
    area: "Sibaganding",
    address: "MWJG+CPR, Sibaganding, Kec. Girsang Sipangan Bolon, Kabupaten Simalungun, Sumatera Utara 21174",
    priceMin: 257401,
    image: localProductImage('hotel', 'Urbanview Gapura Hotel Parapat.jpg'),
    facilities: ["Wi-Fi", "Parkir", "Lake view", "AC & TV", "Meja kerja"],
    rooms: [
      { name: "Standard Twin & Double", price: 257401, range: "Rp257.401/malam" },
      { name: "Superior Twin & Double", price: 286000, range: "Rp286.000/malam" },
      { name: "Deluxe Double", price: 429000, range: "Rp429.000/malam" }
    ]
  }
]

export const DESTINATIONS = [
  {
    id: 1,
    name: "Pantai Bebas Parapat",
    category: "Danau",
    address: "Danau Toba, Jl. Sisingamangaraja, Kel. Tiga Raja/Parapat, Kec. Girsang Sipangan Bolon, Simalungun 21174",
    desc: "Ruang publik terbuka di tepi Danau Toba yang menjadi salah satu titik rekreasi utama di Parapat.",
    ticketText: "Gratis",
    ticketPrice: 0,
    verified: true,
    hours: "Setiap hari, 24 jam",
    pic: "Sinder Sinaga (0821-6234-2890)",
    activities: ["Menikmati pemandangan", "Berjalan santai", "Bersantai keluarga", "Fotografi"],
    facilities: ["Area parkir", "Toilet umum & disabilitas", "Jalur evakuasi", "Pusat informasi", "Tempat ibadah"],
    image: localProductImage('wisata', 'Pantai Bebas Parapat.jpg')
  },
  {
    id: 2,
    name: "Batu Gantung",
    category: "Alam",
    address: "Desa Sibaganding, Kec. Girsang Sipangan Bolon, Kabupaten Simalungun, Sumatera Utara",
    desc: "Formasi batu alam di tebing yang menyerupai sosok manusia tergantung, berkaitan dengan legenda lokal.",
    ticketText: "±Rp25.000",
    ticketPrice: 25000,
    verified: true,
    hours: "Setiap hari 07.00–17.00",
    pic: "Jhon Rinatan Samosir / KM Antony (0819-5887-6505)",
    activities: ["Wisata perahu", "Fotografi tebing", "Wisata legenda"],
    facilities: ["Dermaga keberangkatan", "Kapal pariwisata", "Pelampung"],
    image: localProductImage('wisata', 'Batu Gantung.jpg')
  },
  {
    id: 3,
    name: "Pesanggrahan Bung Karno",
    category: "Sejarah",
    address: "Kawasan Parapat, Kec. Girsang Sipangan Bolon, Kabupaten Simalungun, Sumatera Utara",
    desc: "Bangunan bersejarah yang dikenal sebagai tempat persinggahan/pengasingan Presiden Soekarno pada tahun 1949.",
    ticketText: "Tiket perlu konfirmasi",
    ticketPrice: 0,
    verified: false,
    hours: "Perlu konfirmasi pengelola",
    pic: "Belum terverifikasi",
    activities: ["Wisata sejarah", "Fotografi bangunan"],
    facilities: ["Perlu verifikasi langsung"],
    image: localProductImage('wisata', 'Pesanggrahan Bung Karno.jpg')
  },
  {
    id: 4,
    name: "Monkey Forest Sibaganding",
    category: "Alam",
    address: "Jl. Siborongborong–Parapat, Dusun II Sibaganding, Kec. Girsang Sipangan Bolon, Simalungun 21174",
    desc: "Kawasan wisata alam yang dikenal sebagai habitat beberapa primata di perbukitan Sibaganding.",
    ticketText: "±Rp100.000",
    ticketPrice: 100000,
    verified: true,
    hours: "Setiap hari 10.00–16.00",
    pic: "Abdurachman Manik (0821-6685-4302)",
    activities: ["Observasi satwa", "Edukasi alam", "Fotografi"],
    facilities: ["Area parkir", "3 toilet umum", "Pusat informasi", "Tempat ibadah"],
    image: localProductImage('wisata', 'Monkey Forest Sibaganding.jpg')
  },
  {
    id: 5,
    name: "Harangan Girsang Paradise",
    category: "Ekowisata",
    address: "Kawasan Girsang I/Huta Papande, Kel. Girsang, Kec. Girsang Sipangan Bolon, Simalungun 21174",
    desc: "Kawasan ekowisata berbasis masyarakat dengan perbukitan, hutan, persawahan, panorama Danau Toba, dan budaya lokal.",
    ticketText: "Bergantung aktivitas",
    ticketPrice: 25000,
    verified: false,
    hours: "Hubungi pengelola sebelum datang",
    pic: "0813-9670-2525 (perlu konfirmasi)",
    activities: ["Trekking", "Camping", "Fotografi", "Outbound", "Pengalaman budaya"],
    facilities: ["Parkir", "Toilet", "Area istirahat", "Spot foto", "Jalur trekking"],
    image: localProductImage('wisata', 'Harangan Girsang Paradise.jpg')
  },
  {
    id: 6,
    name: "Air Terjun Halimbingan",
    category: "Alam",
    address: "Kawasan Girsang, Kec. Girsang Sipangan Bolon, Kabupaten Simalungun, Sumatera Utara",
    desc: "Air terjun alami yang menjadi tujuan wisata alam di kawasan Girsang dengan suasana hijau.",
    ticketText: "Tiket perlu konfirmasi",
    ticketPrice: 0,
    verified: false,
    hours: "Disarankan siang hari",
    pic: "Pemandu lokal Girsang",
    activities: ["Trekking ringan", "Fotografi alam"],
    facilities: ["Perlu konfirmasi lapangan"],
    image: localProductImage('wisata', 'Air Terjun Halimbingan.jpg')
  },
  {
    id: 7,
    name: "Dolok Simarbalatuk",
    category: "Alam",
    address: "Area perbukitan Bangun Dolok, Kel. Parapat, Kec. Girsang Sipangan Bolon, Simalungun",
    desc: "Puncak perbukitan di atas Parapat dengan panorama Danau Toba dan kota dari ketinggian.",
    ticketText: "Tiket perlu konfirmasi",
    ticketPrice: 0,
    verified: false,
    hours: "Perlu konfirmasi",
    pic: "Belum terverifikasi",
    activities: ["Trekking", "Sunrise & panorama"],
    facilities: ["Jalur pendakian alami"],
    image: localProductImage('wisata', 'Dolok Simarbalatuk.jpg')
  },
  {
    id: 8,
    name: "Dolok Sipiak",
    category: "Alam",
    address: "Kawasan Parapat / Girsang Sipangan Bolon, Kabupaten Simalungun, Sumatera Utara",
    desc: "Lokasi tambahan yang sedang diteliti untuk basis data ParapatGo.",
    ticketText: "Tiket perlu konfirmasi",
    ticketPrice: 0,
    verified: false,
    hours: "Perlu konfirmasi",
    pic: "Belum terverifikasi",
    activities: ["Observasi alam"],
    facilities: ["Perlu verifikasi"],
    image: localProductImage('wisata', 'Dolok Sipiak.jpg')
  },
  {
    id: 9,
    name: "Huta Simandalahi",
    category: "Budaya",
    address: "Kawasan Girsang, Kec. Girsang Sipangan Bolon, Kabupaten Simalungun, Sumatera Utara",
    desc: "Kampung budaya yang dikenal dengan keberadaan rumah tradisional Batak dan cerita sejarah leluhur setempat.",
    ticketText: "Tiket perlu konfirmasi",
    ticketPrice: 0,
    verified: false,
    hours: "Perlu konfirmasi masyarakat setempat",
    pic: "Tokoh masyarakat Huta Simandalahi",
    activities: ["Arsitektur Rumah Bolon", "Wisata sejarah marga"],
    facilities: ["Permukiman adat"],
    image: localProductImage('wisata', 'Huta Simandalahi.jpg')
  },
  {
    id: 10,
    name: "Sitombom",
    category: "Alam",
    address: "Kawasan Parapat / Girsang Sipangan Bolon, Kabupaten Simalungun, Sumatera Utara",
    desc: "Lokasi tambahan yang sedang diteliti untuk basis data ParapatGo.",
    ticketText: "Tiket perlu konfirmasi",
    ticketPrice: 0,
    verified: false,
    hours: "Perlu konfirmasi",
    pic: "Belum terverifikasi",
    activities: ["Panorama perbukitan"],
    facilities: ["Perlu verifikasi"],
    image: localProductImage('wisata', 'Sitombom.jpg')
  },
  {
    id: 11,
    name: "Gala-Gala",
    category: "Budaya",
    address: "Kawasan Parapat / Girsang Sipangan Bolon, Kabupaten Simalungun, Sumatera Utara",
    desc: "Lokasi tambahan yang sedang diteliti untuk basis data ParapatGo.",
    ticketText: "Tiket perlu konfirmasi",
    ticketPrice: 0,
    verified: false,
    hours: "Perlu konfirmasi",
    pic: "Belum terverifikasi",
    activities: ["Eksplorasi budaya"],
    facilities: ["Perlu verifikasi"],
    image: localProductImage('wisata', 'Gala-Gala.jpg')
  },
  {
    id: 12,
    name: "Batu Lubang",
    category: "Alam",
    address: "Kawasan Parapat / Girsang Sipangan Bolon, Kabupaten Simalungun, Sumatera Utara",
    desc: "Lokasi tambahan bersejarah dan formasi batu alam di jalur lintas Parapat.",
    ticketText: "Tiket perlu konfirmasi",
    ticketPrice: 0,
    verified: false,
    hours: "Perlu konfirmasi",
    pic: "Belum terverifikasi",
    activities: ["Fotografi & sejarah"],
    facilities: ["Perlu verifikasi"],
    image: localProductImage('wisata', 'Batu Lubang.jpg')
  },
  {
    id: 13,
    name: "Batu Gorga",
    category: "Budaya",
    address: "Kawasan Parapat / Girsang Sipangan Bolon, Kabupaten Simalungun, Sumatera Utara",
    desc: "Lokasi tambahan yang sedang diteliti untuk basis data ParapatGo.",
    ticketText: "Tiket perlu konfirmasi",
    ticketPrice: 0,
    verified: false,
    hours: "Perlu konfirmasi",
    pic: "Belum terverifikasi",
    activities: ["Panorama & budaya"],
    facilities: ["Perlu verifikasi"],
    image: localProductImage('wisata', 'Batu Gorga.jpg')
  }
]

export const RESTAURANTS = [
  {
    id: 1,
    name: "Rumah Makan Marina",
    tags: ["Halal", "Seafood"],
    categoryLabel: "Masakan Indonesia & Seafood",
    address: "Jl. Haranggaol No. 48, Parapat, Kabupaten Simalungun, Sumatera Utara",
    hours: "Setiap hari 09.00–20.00",
    phone: "+62 822-7696-4616",
    priceRange: "Rp25.000–Rp50.000/orang",
    services: "Makan di tempat, takeaway",
    image: localProductImage('kuliner', 'Rumah Makan Marina.jpg')
  },
  {
    id: 2,
    name: "M Cafe & Resto",
    tags: ["Asia", "Kopi"],
    categoryLabel: "Indonesia, Asia & Kopi",
    address: "Jl. Kol. TPR Sinaga / MW7P+W7J, Kel. Tiga Raja, Parapat, Simalungun 21174",
    hours: "Sen–Jum 10.30–21.00; Sab–Min 09.00–23.00",
    phone: "+62 811-6578-277",
    priceRange: "Rp50.000–Rp75.000/orang",
    services: "Area duduk terbuka, pemandangan Danau Toba",
    image: localProductImage('kuliner', 'M Cafe & Resto.jpg')
  },
  {
    id: 3,
    name: "Biwa Café & Resto",
    tags: ["Asia", "Kopi"],
    categoryLabel: "Internasional, Asia & Indonesia",
    address: "Jl. Parapat, Parapat, Kabupaten Simalungun, Sumatera Utara 21174",
    hours: "09.00–22.00 (akhir pekan hingga 23.00)",
    phone: "+62 812-8631-1172",
    priceRange: "Rp45.000–Rp90.000/orang",
    services: "Area terbuka, parkir, Wi-Fi gratis, reservasi",
    image: localProductImage('kuliner', 'Biwa Café & Resto.jpg')
  },
  {
    id: 4,
    name: "La Pinus Damasus",
    tags: ["Kopi", "Seafood", "Asia"],
    categoryLabel: "Kafe, Seafood & Asia",
    address: "Jalan Lintas Parapat–Panatapan Sibaganding, Parapat, Simalungun 21174",
    hours: "09.00–21.00 (Sabtu hingga 21.30)",
    phone: "+62 821-6291-2122",
    priceRange: "Rp30.000–Rp65.000/orang",
    services: "Indoor/outdoor, parkir, Wi-Fi gratis, reservasi",
    image: localProductImage('kuliner', 'La Pinus Damasus.jpg')
  },
  {
    id: 5,
    name: "Warung Pak Pos",
    tags: ["Asia"],
    categoryLabel: "Warung Lokal",
    address: "Parapat, Kabupaten Simalungun, Sumatera Utara",
    hours: "Perlu konfirmasi",
    phone: "Belum terverifikasi",
    priceRange: "Perlu konfirmasi",
    services: "Makan di tempat",
    image: localProductImage('kuliner', 'Warung Pak Pos.jpg')
  },
  {
    id: 6,
    name: "Restaurant Asia",
    tags: ["Asia", "Seafood"],
    categoryLabel: "Masakan Asia",
    address: "Area Bandar Sono, Parapat, Kabupaten Simalungun, Sumatera Utara",
    hours: "08.15–21.00 setiap hari",
    phone: "+62 625 41668",
    priceRange: "Perlu konfirmasi",
    services: "Makan di tempat & takeaway",
    image: localProductImage('kuliner', 'Restaurant Asia.jpg')
  },
  {
    id: 7,
    name: "Rumah Makan Islam Murni",
    tags: ["Halal"],
    categoryLabel: "Halal",
    address: "Parapat, Kabupaten Simalungun, Sumatera Utara",
    hours: "Perlu konfirmasi",
    phone: "Belum terverifikasi",
    priceRange: "Perlu konfirmasi",
    services: "Makan di tempat",
    image: localProductImage('kuliner', 'Rumah Makan Islam Murni.jpg')
  },
  {
    id: 8,
    name: "Rumah Makan Khas Batak Tiurma Siboro",
    tags: ["Batak"],
    categoryLabel: "Khas Batak",
    address: "Parapat, Kabupaten Simalungun, Sumatera Utara",
    hours: "Perlu konfirmasi",
    phone: "Belum terverifikasi",
    priceRange: "Perlu konfirmasi",
    services: "Masakan tradisional Batak",
    image: localProductImage('kuliner', 'Rumah Makan Khas Batak Tiurma Siboro.jpg')
  },
  {
    id: 9,
    name: "Ransel Koffie",
    tags: ["Kopi"],
    categoryLabel: "Kafe & Kopi",
    address: "Parapat, Kabupaten Simalungun, Sumatera Utara",
    hours: "Perlu konfirmasi",
    phone: "Belum terverifikasi",
    priceRange: "Perlu konfirmasi",
    services: "Kedai kopi lokal",
    image: localProductImage('kuliner', 'Ransel Koffie.jpg')
  },
  {
    id: 10,
    name: "The Mario's Eatery & Bar",
    tags: ["Asia"],
    categoryLabel: "Restoran, Asia & Indonesia",
    address: "JWRM+5PR, Jl. Sisingamangaraja, Parapat, Simalungun 21174",
    hours: "Sen–Jum 10.00–22.00; Sab–Min 09.00–21.00",
    phone: "Belum terverifikasi",
    priceRange: "Rp50.000–Rp100.000/orang",
    services: "Restoran & Lounge",
    image: localProductImage('kuliner', "The Mario's Eatery & Bar.jpg")
  },
  {
    id: 11,
    name: "Restaurant Sehat",
    tags: ["Asia"],
    categoryLabel: "Chinese & Indonesia",
    address: "Jl. Sisingamangaraja No.60, Tiga Raja, Parapat, Simalungun 21174",
    hours: "Perlu konfirmasi",
    phone: "Belum terverifikasi",
    priceRange: "Perlu konfirmasi",
    services: "Pemandangan danau",
    image: localProductImage('kuliner', 'Restaurant Sehat.jpg')
  },
  {
    id: 12,
    name: "Pondok Azzahra",
    tags: ["Halal"],
    categoryLabel: "Halal",
    address: "Parapat, Kabupaten Simalungun, Sumatera Utara",
    hours: "Perlu konfirmasi",
    phone: "Belum terverifikasi",
    priceRange: "Perlu konfirmasi",
    services: "Masakan Muslim",
    image: localProductImage('kuliner', 'Pondok Azzahra.jpg')
  },
  {
    id: 13,
    name: "WinTie Coffee",
    tags: ["Kopi"],
    categoryLabel: "Kafe & Kopi",
    address: "Parapat, Kabupaten Simalungun, Sumatera Utara",
    hours: "Perlu konfirmasi",
    phone: "Belum terverifikasi",
    priceRange: "Perlu konfirmasi",
    services: "Kedai kopi tepi danau",
    image: localProductImage('kuliner', 'WinTie Coffee.jpg')
  },
  {
    id: 14,
    name: "Rumah Makan Khas Minang",
    tags: ["Halal"],
    categoryLabel: "Halal",
    address: "Parapat, Kabupaten Simalungun, Sumatera Utara",
    hours: "Perlu konfirmasi",
    phone: "Belum terverifikasi",
    priceRange: "Perlu konfirmasi",
    services: "Masakan Minang",
    image: localProductImage('kuliner', 'Rumah Makan Khas Minang.jpg')
  }
]

export const BOATS = [
  {
    id: 1,
    route: "DERMAGA PARAPAT → BATU GANTUNG → PARAPAT",
    name: "KM Antony — Wisata Batu Gantung",
    desc: "Kapal wisata untuk melihat formasi Batu Gantung dari perairan Danau Toba sambil menikmati panorama tebing Sibaganding.",
    capacity: "Maks. 40 orang",
    hours: "07.00–17.00 (mengikuti cuaca)",
    operator: "Jhon Rinatan Samosir",
    price: 25000,
    unit: "per orang",
    perPerson: true,
    image: localProductImage('sewa kapal', 'km antoni.jpg')
  },
  {
    id: 2,
    route: "PARAPAT → TUKTUK SIADONG (SAMOSIR)",
    name: "Speedboat Charter Parapat – Tuktuk",
    desc: "Penyeberangan cepat privat ±20–30 menit untuk grup kecil. Harga indikatif per trip, perlu konfirmasi operator.",
    capacity: "Maks. 8 orang",
    hours: "08.00–17.00",
    operator: "Operator Lokal Parapat",
    price: 450000,
    unit: "per trip",
    perPerson: false,
    image: localProductImage('sewa kapal', 'Speedboat Charter Parapat – Tuktuk.jpg')
  },
  {
    id: 3,
    route: "PELABUHAN TIGA RAJA → TELUK PARAPAT → BATU GANTUNG",
    name: "Sewa Kapal Kayu Rombongan — Keliling Teluk Parapat",
    desc: "Kapal kayu tradisional untuk rombongan keluarga atau kantor, cocok untuk tur santai 2–3 jam. Harga perlu konfirmasi.",
    capacity: "Maks. 30 orang",
    hours: "08.00–17.00",
    operator: "Operator Lokal Tiga Raja",
    price: 850000,
    unit: "per trip",
    perPerson: false,
    image: localProductImage('sewa kapal', 'Sewa Kapal Kayu Rombongan — Keliling Teluk Parapat.jpg')
  }
]

export const PACKAGES = [
  {
    id: "paket-hemat-santai",
    type: "Paket Hemat",
    duration: "2 HARI 1 MALAM",
    title: "Paket Hemat Parapat Santai",
    price: 299000,
    highlights: ["Hotel dekat pelabuhan Tiga Raja", "Kapal wisata Batu Gantung", "Makan siang di Rumah Makan Marina"],
    included: [
      "1 malam menginap di hotel mitra area Tiga Raja (Standard Room)",
      "Tiket kapal wisata Batu Gantung (PP)",
      "1x Voucher makan siang di Rumah Makan Marina",
      "E-Voucher QR terpadu ParapatGo"
    ],
    excluded: ["Transportasi dari/ke kota asal", "Pengeluaran pribadi di luar paket"],
    schedule: [
      "Hari 1: Check-in hotel (14.00) → Jalan sore di Pantai Bebas Parapat",
      "Hari 2: Sarapan → Wisata kapal Batu Gantung → Makan siang di RM Marina → Check-out"
    ],
    image: localProductImage('wisata', 'Pantai Bebas Parapat.jpg')
  },
  {
    id: "paket-hemat-sibaganding",
    type: "Paket Hemat",
    duration: "2 HARI 1 MALAM",
    title: "Paket Hemat Jelajah Alam Sibaganding",
    price: 449000,
    highlights: ["Hotel Tiga Raja + sarapan", "Monkey Forest Sibaganding", "Wisata perahu Batu Gantung"],
    included: [
      "1 malam menginap + sarapan",
      "Tiket masuk Monkey Forest Sibaganding",
      "Perahu wisata Batu Gantung",
      "E-Voucher QR digital"
    ],
    excluded: ["Transportasi antar titik darat", "Makan malam"],
    schedule: [
      "Hari 1: Check-in → Kunjungan Monkey Forest Sibaganding → Sunset Danau Toba",
      "Hari 2: Sarapan → Tur perahu Batu Gantung → Check-out"
    ],
    image: localProductImage('wisata', 'Monkey Forest Sibaganding.jpg')
  },
  {
    id: "paket-hemat-backpacker",
    type: "Paket Hemat",
    duration: "3 HARI 2 MALAM",
    title: "Paket Hemat Backpacker Toba",
    price: 649000,
    highlights: ["2 malam hotel ekonomis", "Trekking ekowisata Girsang", "Sunrise Dolok Simarbalatuk"],
    included: [
      "2 malam kamar ekonomis mitra Parapat",
      "Pemandu lokal trekking Harangan Girsang & Dolok Simarbalatuk",
      "1x Voucher kopi di kedai mitra"
    ],
    excluded: ["Perlengkapan trekking pribadi", "Makan siang & malam"],
    schedule: [
      "Hari 1: Kedatangan di Parapat → Check-in → Pantai Bebas",
      "Hari 2: Trekking Harangan Girsang Paradise → Ngopi sore",
      "Hari 3: Sunrise Dolok Simarbalatuk → Check-out"
    ],
    image: localProductImage('wisata', 'Harangan Girsang Paradise.jpg')
  },
  {
    id: "paket-komplit-heritage",
    type: "Paket Komplit",
    duration: "3 HARI 2 MALAM",
    title: "Paket Komplit Heritage Toba",
    price: 1850000,
    highlights: ["Resor Niagara — Deluxe Lake View", "Kapal privat & pemandu", "Pesanggrahan Bung Karno"],
    included: [
      "2 malam di Hotel Niagara Parapat (Deluxe Lake View)",
      "Sewa kapal privat wisata Batu Gantung & Teluk Parapat",
      "Tur budaya Huta Simandalahi & Pesanggrahan Bung Karno",
      "2x Voucher kuliner khas Batak & Nusantara"
    ],
    excluded: ["Tiket pesawat/transportasi luar Parapat"],
    schedule: [
      "Hari 1: Check-in Niagara Parapat → Makan malam tepi danau",
      "Hari 2: Kapal privat Batu Gantung → Wisata sejarah & budaya",
      "Hari 3: Fasilitas resor → Check-out"
    ],
    image: localProductImage('wisata', 'Pesanggrahan Bung Karno.jpg')
  },
  {
    id: "paket-komplit-bobocabin",
    type: "Paket Komplit",
    duration: "3 HARI 2 MALAM",
    title: "Paket Komplit Smart Cabin Bobocabin",
    price: 2950000,
    highlights: ["Smart Cabin Bobocabin", "BBQ & fire pit", "Tur Samosir"],
    included: [
      "2 malam di Bobocabin Patra Parapat",
      "Paket BBQ & Fire Pit malam hari",
      "Speedboat charter Parapat – Tuktuk Samosir (PP)",
      "Voucher kafe & kuliner Parapat"
    ],
    excluded: ["Belanja suvenir pribadi"],
    schedule: [
      "Hari 1: Check-in Bobocabin → Malam BBQ & api unggun",
      "Hari 2: Speedboat ke Tuktuk Samosir → Kembali ke Parapat",
      "Hari 3: Santai pagi menghadap danau → Check-out"
    ],
    image: localProductImage('hotel', 'Bobocabin Patra Parapat.jpg')
  }
]

const IMAGE_CATALOGS = {
  hotel: HOTELS,
  destination: DESTINATIONS,
  culinary: RESTAURANTS,
  boat: BOATS,
  package: PACKAGES,
}

function normalizeCatalogName(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

export function getProductImage(item, kind) {
  const name = normalizeCatalogName(item?.name || item?.spot_name || item?.title)
  const localItem = IMAGE_CATALOGS[kind]?.find((entry) =>
    normalizeCatalogName(entry.name || entry.title) === name
  )

  return localItem?.image || item?.image_url || item?.image || ''
}
