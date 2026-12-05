import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useLang, LANGUAGES } from '../LanguageContext'
import QuickExit from './QuickExit'

// One menu for the whole app: sidebar on wide screens, slide-in drawer on phones
export const NAV = [
  { to: '/', icon: '🏡', tint: 'bg-brand-100', title: 'nav_home', end: true },
  { to: '/check', icon: '🔍', tint: 'bg-amber-100', title: 'checkTitle', desc: 'checkDesc' },
  { to: '/vault', icon: '🔒', tint: 'bg-brand-100', title: 'vaultTitle', desc: 'vaultDesc' },
  { to: '/takedown', icon: '📢', tint: 'bg-sky-100', title: 'takedownTitle', desc: 'takedownDesc' },
  { to: '/help', icon: '💬', tint: 'bg-sage-100', title: 'helpTitle', desc: 'helpDesc' },
  { to: '/fake-account-detector', icon: '🕵️', tint: 'bg-orange-100', title: 'fakeAccountTitle', desc: 'fakeAccountDesc' },
]

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 shrink-0">
      <span className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center text-lg">🛡️</span>
      <span className="text-lg font-extrabold text-brand-800 tracking-tight">GuardHer</span>
    </Link>
  )
}

function LanguagePicker({ className = '' }) {
  const { lang, setLang } = useLang()
  return (
    <select
      value={lang}
      onChange={(e) => setLang(e.target.value)}
      className={`border border-brand-100 bg-white text-stone-700 px-3 py-2 rounded-full text-sm ${className}`}
      aria-label="Language"
    >
      {Object.entries(LANGUAGES).map(([code, name]) => (
        <option key={code} value={code}>{name}</option>
      ))}
    </select>
  )
}

function Helpline() {
  const { t } = useLang()
  return (
    <a href="tel:7711" className="flex items-center gap-3 rounded-2xl bg-sage-50 border border-sage-100 p-3 text-sm text-stone-700 hover:bg-sage-100 transition">
      <span className="w-9 h-9 shrink-0 rounded-full bg-white text-sage-700 flex items-center justify-center">📞</span>
      <span className="leading-snug">{t('helpline')}</span>
    </a>
  )
}

function Menu() {
  const { t } = useLang()
  return (
    <nav className="space-y-1.5">
      {NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `group relative flex items-center gap-3 rounded-2xl p-2.5 pr-3 transition-all duration-200 ${
              isActive ? 'bg-white shadow-soft' : 'hover:bg-white/70 hover:translate-x-0.5'
            }`
          }
        >
          {({ isActive }) => (
            <>
              {/* Active marker slides in */}
              <span
                className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 rounded-full bg-brand-600 transition-all duration-300 ${
                  isActive ? 'h-8 opacity-100' : 'h-0 opacity-0'
                }`}
              />
              <span className={`w-11 h-11 shrink-0 rounded-xl ${item.tint} flex items-center justify-center text-xl transition-transform duration-200 group-hover:scale-105`}>
                {item.icon}
              </span>
              <span className="min-w-0">
                <span className={`block font-bold text-sm ${isActive ? 'text-brand-800' : 'text-stone-800'}`}>{t(item.title)}</span>
                {item.desc && <span className="block text-xs text-stone-500 leading-snug line-clamp-2">{t(item.desc)}</span>}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

export default function Layout() {
  const { t } = useLang()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  // Close the phone menu after choosing a page
  useEffect(() => setOpen(false), [pathname])

  return (
    <div className="min-h-screen bg-cream md:grid md:grid-cols-[18rem_1fr]">
      {/* ---------- Sidebar (tablets & computers) ---------- */}
      <aside className="hidden md:flex flex-col gap-6 sticky top-0 h-screen overflow-y-auto border-r border-brand-100 bg-brand-50/60 px-4 py-5">
        <Logo />
        <Menu />
        <div className="mt-auto space-y-3">
          <LanguagePicker className="w-full" />
          <Helpline />
        </div>
      </aside>

      {/* ---------- Main column ---------- */}
      <div className="flex flex-col min-h-screen min-w-0">
        <header className="sticky top-0 z-20 bg-cream/90 backdrop-blur border-b border-brand-100">
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-2 px-4 md:px-8 py-3">
            <div className="flex items-center gap-2 md:hidden">
              <button
                onClick={() => setOpen(true)}
                className="w-10 h-10 rounded-full bg-white border border-brand-100 text-stone-700 text-xl flex items-center justify-center active:scale-95 transition"
                aria-label="Menu"
              >
                ☰
              </button>
              <Logo />
            </div>
            <div className="hidden md:block" />
            <QuickExit />
          </div>
        </header>

        {/* key = pathname: each page fades in gently */}
        <main key={pathname} className="flex-1 w-full max-w-3xl mx-auto px-4 md:px-8 pt-5 md:pt-8 pb-8 gh-fade">
          <Outlet />
        </main>

        <footer className="md:hidden sticky bottom-0 z-10 bg-white/95 backdrop-blur border-t border-brand-100">
          <a href="tel:7711" className="flex items-center justify-center gap-2 text-sm text-stone-700 py-3 px-4">
            <span className="w-7 h-7 shrink-0 rounded-full bg-sage-100 text-sage-700 flex items-center justify-center">📞</span>
            <span>{t('helpline')}</span>
          </a>
        </footer>
      </div>

      {/* ---------- Slide-in menu (phones) ---------- */}
      <div className={`md:hidden fixed inset-0 z-40 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
        <div
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-stone-900/40 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
        />
        <div
          className={`absolute left-0 top-0 h-full w-[85%] max-w-xs bg-cream shadow-2xl flex flex-col gap-6 px-4 py-5 overflow-y-auto transition-transform duration-300 ease-out ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between">
            <Logo />
            <button
              onClick={() => setOpen(false)}
              className="w-9 h-9 rounded-full bg-white border border-brand-100 text-stone-600"
              aria-label="Close menu"
            >
              ✕
            </button>
          </div>
          <Menu />
          <div className="mt-auto space-y-3">
            <LanguagePicker className="w-full" />
            <Helpline />
          </div>
        </div>
      </div>
    </div>
  )
}
