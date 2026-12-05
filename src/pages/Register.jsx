import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, Mail, Phone, User } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

const ADMIN_EMAIL = 'admin@parapatgo.id'

export default function Register() {
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [infoMsg, setInfoMsg] = useState('')

  async function handleRegister(e) {
    e.preventDefault()
    setErrorMsg('')
    setInfoMsg('')

    const cleanEmail = email.trim().toLowerCase()
    if (cleanEmail === ADMIN_EMAIL) {
      setErrorMsg('Email ini dicadangkan untuk akun admin dan tidak dapat didaftarkan di sini.')
      return
    }

    setLoading(true)

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          phone: phone.trim(),
        },
      },
    })

    if (error) {
      setLoading(false)
      setErrorMsg(error.message)
      return
    }

    if (data?.user?.id) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: fullName.trim(),
        phone: phone.trim(),
        role: 'user',
      })
    }

    setLoading(false)

    if (data?.session) {
      navigate('/')
    } else {
      setInfoMsg(
        'Pendaftaran akun pengguna berhasil! Silakan cek email Anda jika verifikasi aktif, lalu masuk melalui halaman Masuk.'
      )
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8">
        <span className="text-[11px] font-bold tracking-widest uppercase text-tobaTeal">
          PENDAFTARAN WISATAWAN
        </span>
        <h1 className="font-heading text-2xl font-extrabold text-charcoalToba mt-1">
          Buat Akun PARAPATGO!
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Daftar sebagai pengguna untuk menyusun itinerary dan menyimpan rencana perjalanan Anda.
        </p>

        {errorMsg && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div className="mt-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 text-xs">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleRegister} className="mt-5 space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-bold text-charcoalToba mb-1">
              Nama Lengkap
            </label>
            <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5 bg-warmGray">
              <User className="w-4 h-4 text-gray-400" />
              <input
                id="reg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama lengkap Anda"
                className="bg-transparent text-sm w-full focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-xs font-bold text-charcoalToba mb-1">
              Nomor WhatsApp / HP
            </label>
            <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5 bg-warmGray">
              <Phone className="w-4 h-4 text-gray-400" />
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08xxxxxxxxxx"
                className="bg-transparent text-sm w-full focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-bold text-charcoalToba mb-1">
              Email
            </label>
            <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5 bg-warmGray">
              <Mail className="w-4 h-4 text-gray-400" />
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="bg-transparent text-sm w-full focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-bold text-charcoalToba mb-1">
              Kata Sandi
            </label>
            <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5 bg-warmGray">
              <Lock className="w-4 h-4 text-gray-400" />
              <input
                id="reg-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="bg-transparent text-sm w-full focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg bg-ulosRed hover:bg-deepMaroon disabled:opacity-60 text-white font-semibold text-sm transition shadow-sm"
          >
            {loading ? 'Mendaftarkan...' : 'Daftar Akun'}
          </button>
        </form>

        <p className="text-xs text-gray-500 mt-6 text-center">
          Sudah punya akun?{' '}
          <Link to="/login" className="font-bold text-ulosRed hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  )
}