import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, Mail } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  async function handleLogin(e) {
    e.preventDefault()
    setErrorMsg('')
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    setLoading(false)

    if (error) {
      setErrorMsg(error.message)
      return
    }

    navigate('/')
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8">
        <span className="text-[11px] font-bold tracking-widest uppercase text-ulosRed">
          AKUN PARAPATGO!
        </span>
        <h1 className="font-heading text-2xl font-extrabold text-charcoalToba mt-1">
          Masuk ke Akun Anda
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Akses rencana perjalanan dan pesanan wisata Danau Toba Anda.
        </p>

        {errorMsg && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-5 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-bold text-charcoalToba mb-1">
              Email
            </label>
            <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5 bg-warmGray">
              <Mail className="w-4 h-4 text-gray-400" />
              <input
                id="login-email"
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
            <label htmlFor="login-password" className="block text-xs font-bold text-charcoalToba mb-1">
              Kata Sandi
            </label>
            <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5 bg-warmGray">
              <Lock className="w-4 h-4 text-gray-400" />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="bg-transparent text-sm w-full focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg bg-ulosRed hover:bg-deepMaroon disabled:opacity-60 text-white font-semibold text-sm transition shadow-sm"
          >
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="text-xs text-gray-500 mt-6 text-center">
          Belum punya akun?{' '}
          <Link to="/register" className="font-bold text-ulosRed hover:underline">
            Daftar sekarang
          </Link>
        </p>
      </div>
    </div>
  )
}