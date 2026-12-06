
import logo from '../assets/logo.jpeg'

export default function Logo({ className = "w-10 h-10" }) {
  return (
    <div
      className={`rounded-full overflow-hidden border-2 border-ulosRed shadow-sm bg-white flex items-center justify-center ${className}`}
    >
      <img
        src={logo}
        alt="ParapatGo Logo"
        className="w-full h-full object-cover"
      />
    </div>
  )
}
