import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Hotels from './pages/Hotels'
import Destinations from './pages/Destinations'
import Culinaries from './pages/Culinaries'
import Boats from './pages/Boats'
import Packages from './pages/Packages'
import CustomItinerary from './pages/CustomItinerary'
import Login from './pages/Login'
import Register from './pages/Register'
import Admin from './pages/Admin'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-warmGray text-charcoalToba">
        <div className="ulos-stripe w-full" />
        <Navbar />
        <main className="flex-1">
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
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}