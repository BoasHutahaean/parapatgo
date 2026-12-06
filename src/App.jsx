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