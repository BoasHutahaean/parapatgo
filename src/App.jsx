import { Component } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Hotels from './pages/Hotels'
import Destinations from './pages/Destinations'
import Culinaries from './pages/Culinaries'
import Boats from './pages/Boats'
import Packages from './pages/packages'
import CustomItinerary from './pages/CustomItinerary'
import Login from './pages/Login'
import Register from './pages/Register'
import Admin from './pages/Admin'
import Orders from './pages/Orders'

class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Terjadi kesalahan saat memuat halaman.',
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-lg px-4 py-14">
          <div className="rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm">
            <h1 className="font-heading text-xl font-extrabold text-charcoalToba">
              Halaman Gagal Dimuat
            </h1>
            <p className="mt-2 text-xs text-gray-600">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-ulosRed px-4 py-2 text-xs font-bold text-white hover:bg-deepMaroon"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

const hashRoutePaths = {
  '#hotel': '/hotel',
  '#destinasi': '/destinasi',
  '#kuliner': '/kuliner',
  '#sewa-kapal': '/sewa-kapal',
  '#paket': '/paket',
  '#itinerary': '/itinerary',
}

function AppLayout() {
  const location = useLocation()
  const homeClass = location.pathname === '/' ? 'home-route' : ''
  const legacyHashPath =
    location.pathname === '/' ? hashRoutePaths[location.hash] : undefined

  if (legacyHashPath) return <Navigate to={legacyHashPath} replace />

  return (
    <div className={`min-h-screen flex flex-col bg-warmGray text-charcoalToba ${homeClass}`}>
      <div className="ulos-stripe w-full" />
      <Navbar />
      <main className="flex-1">
        <div key={location.pathname} className="route-transition">
          <RouteErrorBoundary key={location.pathname}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/hotel" element={<Hotels />} />
              <Route path="/destinasi" element={<Destinations />} />
              <Route path="/kuliner" element={<Culinaries />} />
              <Route path="/sewa-kapal" element={<Boats />} />
              <Route path="/paket" element={<Packages />} />
              <Route path="/itinerary" element={<CustomItinerary />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/pesanan" element={<Orders />} />
            </Routes>
          </RouteErrorBoundary>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppLayout />
    </BrowserRouter>
  )
}