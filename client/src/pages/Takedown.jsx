import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../LanguageContext'
import { PLATFORMS } from '../data/takedown'

const CONTACTS = [
  { icon: '🚓', name: 'policeName', desc: 'policeDesc', tel: '991', label: '991' },
  { icon: '⚖️', name: 'ewlaName', desc: 'ewlaDesc', tel: '+251115508394', label: '+251 11 550 8394' },
  { icon: '💜', name: 'helplineName', desc: 'helplineDesc', tel: '7711', label: '7711' },
]

export default function Takedown() {
  const { lang, t } = useLang()
  const [platform, setPlatform] = useState(null)
  const steps = platform ? (PLATFORMS[platform][lang] || PLATFORMS[platform].am) : []

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-900">{t('takedownTitle')}</h1>
        <p className="text-sm text-stone-600 mt-1">{t('takedownIntro')}</p>
      </div>

      {/* Save evidence first */}
      <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4">
        <p className="font-semibold text-amber-900">{t('beforeTitle')}</p>
        <p className="text-sm text-amber-900 mt-1">{t('beforeText')}</p>
        <Link to="/vault" className="inline-block mt-3 bg-brand-700 text-white text-sm font-semibold px-4 py-2 rounded-xl">
          {t('openVault')}
        </Link>
      </div>
            <div className="bg-teal-50 border border-teal-300 rounded-2xl p-4">
        <p className="font-semibold text-teal-900">{t('blockTipTitle')}</p>
        <p className="text-sm text-teal-900 mt-1">{t('blockTipText')}</p>
      </div>

      {/* Choose platform */}
      <div className="grid grid-cols-3 gap-2">
        {Object.entries(PLATFORMS).map(([name, p]) => (
          <button
            key={name}
            onClick={() => setPlatform(name)}
            className={`rounded-2xl p-3 text-center border-2 ${
              platform === name ? 'border-brand-700 bg-brand-100' : 'border-transparent bg-white shadow-soft'
            }`}
          >
            <div className="text-2xl">{p.icon}</div>
            <div className="text-xs font-semibold mt-1">{name}</div>
          </button>
        ))}
      </div>

      {/* Steps */}
      {platform && (
        <div className="bg-white rounded-2xl p-4 shadow-soft">
          <h2 className="font-semibold text-stone-900 mb-2">
            {t('stepsFor')} {platform}
          </h2>
          <ol className="list-decimal list-inside space-y-2 text-stone-700">
            {steps.map((s, i) => <li key={i}>{s}</li>)}
          </ol>
        </div>
      )}

      {/* Intimate images */}
      <div className="bg-brand-100 rounded-2xl p-4">
        <p className="font-semibold text-brand-900">{t('nciiTitle')}</p>
        <p className="text-sm text-brand-900 mt-1">{t('nciiText')}</p>
        <div className="flex gap-2 mt-3">
          <a href="https://stopncii.org" target="_blank" rel="noreferrer"
             className="flex-1 bg-brand-700 text-white text-center text-sm font-semibold py-2 rounded-xl">
            StopNCII.org
          </a>
          <a href="https://takeitdown.ncmec.org" target="_blank" rel="noreferrer"
             className="flex-1 border-2 border-brand-700 text-brand-700 text-center text-sm font-semibold py-2 rounded-xl">
            Take It Down
          </a>
        </div>
      </div>

      {/* Escalation */}
      <div>
        <h2 className="font-semibold text-stone-900 mb-2">{t('escalateTitle')}</h2>
        <div className="space-y-2">
          {CONTACTS.map((c) => (
            <a key={c.tel} href={`tel:${c.tel}`} className="flex items-center gap-3 bg-white rounded-2xl p-4 shadow-soft">
              <span className="text-3xl">{c.icon}</span>
              <div className="flex-1">
                <p className="font-semibold">{t(c.name)}</p>
                <p className="text-xs text-stone-600">{t(c.desc)}</p>
              </div>
              <span className="text-brand-700 font-bold text-sm">{c.label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}