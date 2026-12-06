
import logo from '../assets/logo.jpeg'

export default function Logo({ className = "w-10 h-10", alt = "ParapatGo Logo" }) {
  return (
    <div
      className={`rounded-full overflow-hidden border-2 border-ulosRed shadow-sm bg-white flex items-center justify-center ${className}`}
    >
      <img
        src={logo}
        alt={alt}
        width="1600"
        height="1018"
        className="w-full h-full object-cover"
      />
    </div>
  )
}
