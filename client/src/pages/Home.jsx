import { Link } from 'react-router-dom'
import { useLang } from '../LanguageContext'
import { NAV } from '../components/Layout'

export default function Home() {
  const { t } = useLang()
  const cards = NAV.filter((n) => n.desc)

  return (
    <div className="space-y-6 md:space-y-8">
      {/* A calm welcome */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-100 via-brand-50 to-amber-50 p-6 md:p-10 shadow-soft">
        <span className="gh-float absolute -right-6 -top-6 w-32 h-32 md:w-48 md:h-48 rounded-full bg-brand-200/40" aria-hidden />
        <span className="gh-float-slow absolute right-16 bottom-[-2.5rem] w-24 h-24 md:w-32 md:h-32 rounded-full bg-amber-100/70" aria-hidden />
        <div className="relative">
          <p className="text-3xl md:text-4xl">🌸</p>
          <h1 className="text-2xl md:text-4xl font-extrabold text-brand-900 mt-2 leading-snug max-w-xl">{t('home_hello')}</h1>
          <p className="text-stone-700 mt-3 leading-relaxed max-w-xl md:text-lg">{t('home_notAlone')}</p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-stone-500 px-1">{t('home_whatToDo')}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {cards.map((c, i) => (
            <Link
              key={c.to}
              to={c.to}
              style={{ animationDelay: `${i * 70}ms` }}
              className="gh-fade group flex items-center gap-4 bg-white rounded-3xl p-4 shadow-soft transition-all duration-200 hover:-translate-y-1 hover:shadow-lg active:scale-[0.98]"
            >
              <span className={`w-14 h-14 shrink-0 rounded-2xl ${c.tint} flex items-center justify-center text-2xl transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3`}>
                {c.icon}
              </span>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-stone-800">{t(c.title)}</h3>
                <p className="text-sm text-stone-500 leading-snug">{t(c.desc)}</p>
              </div>
              <span className="text-2xl text-stone-300 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-brand-400" aria-hidden>›</span>
            </Link>
          ))}
        </div>
      </section>

      <p className="text-xs text-stone-500 text-center px-4 leading-relaxed">🔒 {t('privacyNote')}</p>
    </div>
  )
}
