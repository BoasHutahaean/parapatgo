import { PARAPATGO_LOGO_SVG } from '../data/catalogData'

export default function Logo({ className = "w-10 h-10" }) {
  return (
    <div
      className={`rounded-full overflow-hidden border-2 border-ulosRed shadow-sm bg-white flex items-center justify-center ${className}`}
      dangerouslySetInnerHTML={{ __html: PARAPATGO_LOGO_SVG }}
    />
  )
}
