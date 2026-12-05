import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-charcoalToba text-white mt-16 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 items-start">
          {/* Kolom 1: Emblem / Logo, Tagline & Deskripsi */}
          <div className="lg:col-span-4 space-y-3.5">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-ulosRed to-deepMaroon border-2 border-goldToba text-white font-heading font-extrabold text-sm flex items-center justify-center shadow-sm shrink-0">
                PG
              </div>
              <div>
                <div className="font-heading font-extrabold text-sm tracking-wide text-white uppercase">
                  PARAPATGO!
                </div>
                <div className="text-[10px] font-bold tracking-widest uppercase text-goldToba">
                  DANAU TOBA · PARAPAT
                </div>
              </div>
            </Link>

            <h2 className="font-heading text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white pt-1">
              LIBURAN TOBA, SATU PESANAN.
            </h2>

            <p className="text-xs text-gray-300 leading-relaxed max-w-xs">
              Platform wisata terpadu Parapat &amp; Danau Toba — menghubungkan wisatawan dengan hotel, destinasi, operator kapal, dan UMKM kuliner lokal.
            </p>
          </div>

          {/* Kolom 2: JELAJAHI */}
          <div className="lg:col-span-2">
            <h3 className="font-heading text-[11px] font-extrabold uppercase tracking-wider text-white mb-4">
              JELAJAHI
            </h3>
            <ul className="space-y-2.5 text-xs text-gray-300">
              <li>
                <Link to="/hotel" className="hover:text-white transition">
                  Hotel
                </Link>
              </li>
              <li>
                <Link to="/destinasi" className="hover:text-white transition">
                  Destinasi Wisata
                </Link>
              </li>
              <li>
                <Link to="/kuliner" className="hover:text-white transition">
                  Kuliner
                </Link>
              </li>
              <li>
                <Link to="/sewa-kapal" className="hover:text-white transition">
                  Sewa Kapal
                </Link>
              </li>
              <li>
                <Link to="/paket" className="hover:text-white transition">
                  Paket Wisata
                </Link>
              </li>
              <li>
                <Link to="/itinerary" className="hover:text-white transition">
                  Custom Itinerary
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 3: LAYANAN */}
          <div className="lg:col-span-3">
            <h3 className="font-heading text-[11px] font-extrabold uppercase tracking-wider text-white mb-4">
              LAYANAN
            </h3>
            <ul className="space-y-2.5 text-xs text-gray-300">
              <li>
                <Link to="/itinerary" className="hover:text-white transition">
                  Pesanan &amp; Itinerary Saya
                </Link>
              </li>
              <li>
                <Link to="/paket" className="hover:text-white transition">
                  Paket Hemat &amp; Komplit
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition">
                  Daftar Akun Wisatawan
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition">
                  Kelola Katalog Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 4: KONTAK */}
          <div className="lg:col-span-3">
            <h3 className="font-heading text-[11px] font-extrabold uppercase tracking-wider text-white mb-4">
              KONTAK
            </h3>
            <ul className="space-y-3 text-xs text-gray-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-ulosRed shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  Parapat, Kec. Girsang Sipangan Bolon, Simalungun, Sumatera Utara
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-ulosRed shrink-0" />
                <span>+62 812-6000-2026</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-ulosRed shrink-0" />
                <span>halo@parapatgo.id</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Garis pemisah & Copyright terpusat */}
        <div className="mt-10 pt-6 border-t border-white/10 text-center text-[11px] text-gray-400">
          © {new Date().getFullYear()} PARAPATGO! — Seluruh harga bersifat indikatif hingga dikonfirmasi mitra.
        </div>
      </div>
    </footer>
  )
}