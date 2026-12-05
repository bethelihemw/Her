import { Link } from 'react-router-dom'
import { useLang } from '../LanguageContext'

const cards = [
  { to: '/check', icon: '🔍', title: 'checkTitle', desc: 'checkDesc' },
  { to: '/vault', icon: '🔒', title: 'vaultTitle', desc: 'vaultDesc' },
  { to: '/takedown', icon: '📢', title: 'takedownTitle', desc: 'takedownDesc' },
  { to: '/help', icon: '💬', title: 'helpTitle', desc: 'helpDesc' },
  {
    to: '/fake-account-detector',
    icon: '🕵️',
    title: 'fakeAccountTitle',
    desc: 'fakeAccountDesc',
  },
]

export default function Home() {
  const { t } = useLang()

  return (
    <div className="space-y-4">
      <div className="text-center py-4">
        <h1 className="text-2xl font-bold text-purple-800">{t('tagline')}</h1>
        <p className="text-sm text-gray-600 mt-2">{t('privacyNote')}</p>
      </div>

      {cards.map((c) => (
        <Link
          key={c.to}
          to={c.to}
          className="flex items-center gap-4 bg-white rounded-2xl p-5 shadow-sm active:scale-[0.98] transition"
        >
          <span className="text-4xl">{c.icon}</span>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{t(c.title)}</h2>
            <p className="text-sm text-gray-600">{t(c.desc)}</p>
          </div>
        </Link>
      ))}
    </div>
  )
}