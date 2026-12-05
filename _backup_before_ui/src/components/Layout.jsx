import { Link, Outlet } from 'react-router-dom'
import { useLang, LANGUAGES } from '../LanguageContext'
import QuickExit from './QuickExit'

export default function Layout() {
  const { lang, setLang, t } = useLang()

  return (
    <div className="min-h-screen bg-purple-50 flex flex-col">
      <header className="sticky top-0 z-10 bg-white shadow-sm">
        <div className="max-w-md mx-auto flex items-center justify-between p-3">
          <Link to="/" className="text-xl font-bold text-purple-700">
            🛡️ GuardHer
          </Link>
          <div className="flex items-center gap-2">
            <select
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          className="border border-purple-300 text-purple-700 px-2 py-1 rounded-full text-sm bg-white"
        >
          {Object.entries(LANGUAGES).map(([code, name]) => (
            <option key={code} value={code}>{name}</option>
          ))}
        </select>
            <QuickExit />
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-md mx-auto p-4">
        <Outlet />
      </main>

      <footer className="sticky bottom-0 bg-purple-700 text-white text-center text-sm p-3">
        <a href="tel:7711" className="underline">
          {t('helpline')}
        </a>
      </footer>
    </div>
  )
}