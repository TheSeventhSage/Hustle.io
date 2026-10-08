import { getInitials } from '../messages.utils.js'

export function Avatar({ name, avatar, size = 40, online = false }) {
  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      {avatar ? (
        <img src={avatar} alt={name} className="h-full w-full rounded-full object-cover" />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center rounded-full text-white font-bold"
          style={{ background: 'linear-gradient(135deg, #1E4D35, #0A2318)', fontSize: size * 0.35 }}
        >
          {getInitials(name)}
        </div>
      )}
      {online && (
        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-400 ring-2 ring-white" />
      )}
    </div>
  )
}
