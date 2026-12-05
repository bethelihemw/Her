// Round initials + online dot, coloured by the kind of professional
const COLORS = {
  psychologist: 'bg-sage-100 text-sage-700',
  lawyer: 'bg-amber-100 text-amber-800',
  police: 'bg-sky-100 text-sky-800',
  ngo: 'bg-pink-100 text-pink-800',
}

export const TYPE_ICON = { psychologist: '🧠', lawyer: '⚖️', police: '👮‍♀️', ngo: '🤝' }

export function initials(name = '') {
  return name
    .replace(/^(Dr|Att|Insp|Sgt)\.\s*/, '')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
}

export default function ProAvatar({ pro, size = 'w-12 h-12 text-base' }) {
  return (
    <div className={`relative shrink-0 ${size} rounded-full flex items-center justify-center font-bold ${COLORS[pro.type] || 'bg-stone-100'}`}>
      {initials(pro.name)}
      <span
        className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${pro.online ? 'bg-green-500' : 'bg-stone-300'}`}
      />
    </div>
  )
}
