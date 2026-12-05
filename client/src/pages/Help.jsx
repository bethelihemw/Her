import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLang, LANGUAGES } from '../LanguageContext'
import { useVaultSession } from '../VaultSession'
import { listCases, removeCase } from '../lib/vault'
import { api, caseHeaders } from '../lib/chatApi'
import VaultGate from '../components/VaultGate'
import ProAvatar, { TYPE_ICON } from '../components/chat/ProAvatar'

const TYPES = ['psychologist', 'lawyer', 'police', 'ngo']

export default function Help() {
  return (
    <VaultGate>
      <HelpHome />
    </VaultGate>
  )
}

function HelpHome() {
  const { t } = useLang()
  const { key } = useVaultSession()
  const [pros, setPros] = useState(null)
  const [chats, setChats] = useState(null)
  const [type, setType] = useState('all')
  const [language, setLanguage] = useState('all')
  const [error, setError] = useState('')

  async function loadChats() {
    const saved = await listCases(key)
    const out = await Promise.all(
      saved.map(async (s) => {
        try {
          const d = await api(`/api/cases/${s.caseId}`, { headers: caseHeaders(s) })
          const seen = d.case.readAt.survivor || ''
          return {
            ...s,
            case: d.case,
            last: d.messages[d.messages.length - 1],
            unread: d.messages.filter((m) => m.from === 'pro' && m.at > seen).length,
          }
        } catch (e) {
          return { ...s, gone: e.status === 404, offline: e.status !== 404 }
        }
      })
    )
    setChats(out)
  }

  useEffect(() => {
    api('/api/pros')
      .then((d) => setPros(d.pros))
      .catch(() => setError(t('h_serverDown')))
    loadChats()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function forget(caseId) {
    await removeCase(key, caseId)
    loadChats()
  }

  const shown = (pros || []).filter(
    (p) => (type === 'all' || p.type === type) && (language === 'all' || p.languages.includes(language))
  )

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-900">{t('helpTitle')}</h1>
        <p className="text-sm text-stone-600 mt-1">{t('h_intro')}</p>
      </div>

      {/* Her conversations */}
      {chats?.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-semibold text-stone-800">{t('h_myChats')}</h2>
          {chats.map((c) =>
            c.gone ? (
              <div key={c.caseId} className="bg-white rounded-2xl p-3 shadow-soft flex justify-between items-center text-sm">
                <span className="text-stone-500">
                  {c.proName} · {t('h_chatGone')}
                </span>
                <button onClick={() => forget(c.caseId)} className="text-rose-600">
                  {t('h_remove')}
                </button>
              </div>
            ) : (
              <Link
                key={c.caseId}
                to={`/help/chat/${c.caseId}`}
                className="bg-white rounded-2xl p-3 shadow-soft flex items-center gap-3 active:scale-[0.98] transition"
              >
                {c.case?.pro ? <ProAvatar pro={c.case.pro} size="w-10 h-10 text-sm" /> : <span className="text-2xl">💬</span>}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold truncate">{c.proName}</span>
                    {c.case && <StatusBadge status={c.case.status} />}
                  </div>
                  <p className="text-sm text-stone-500 truncate">{lastText(c.last, t)}</p>
                </div>
                {c.unread > 0 && (
                  <span className="bg-brand-700 text-white text-xs font-bold rounded-full min-w-6 h-6 px-2 flex items-center justify-center">
                    {c.unread}
                  </span>
                )}
              </Link>
            )
          )}
        </section>
      )}

      {/* Directory */}
      <section className="space-y-3">
        <h2 className="font-semibold text-stone-800">{t('h_findPro')}</h2>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {['all', ...TYPES].map((k) => (
            <button
              key={k}
              onClick={() => setType(k)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-sm border ${
                type === k ? 'bg-brand-700 text-white border-brand-700' : 'bg-white border-brand-100 text-brand-700'
              }`}
            >
              {k === 'all' ? t('h_allTypes') : `${TYPE_ICON[k]} ${t(`type_${k}`)}`}
            </button>
          ))}
        </div>

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="w-full rounded-2xl border border-brand-100 p-2 bg-white text-sm"
        >
          <option value="all">{t('h_allLanguages')}</option>
          {Object.entries(LANGUAGES).map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>

        {error && <p className="text-sm text-rose-600">{error}</p>}
        {pros && shown.length === 0 && <p className="text-sm text-stone-500 text-center">{t('h_noMatch')}</p>}

        {shown.map((p) => (
          <Link
            key={p.id}
            to={`/help/pro/${p.id}`}
            className="bg-white rounded-2xl p-4 shadow-soft flex gap-3 active:scale-[0.98] transition"
          >
            <ProAvatar pro={p} />
            <div className="min-w-0">
              <p className="font-semibold text-stone-900">{p.name}</p>
              <p className="text-sm text-brand-700">
                {TYPE_ICON[p.type]} {t(`type_${p.type}`)} · {p.region}
              </p>
              <p className="text-xs text-stone-500 mt-1">
                {p.languages.map((l) => LANGUAGES[l]).join(' · ')}
              </p>
              <p className={`text-xs mt-1 ${p.online ? 'text-green-700' : 'text-stone-400'}`}>
                {p.online ? t('h_online') : t('h_offline')}
              </p>
            </div>
          </Link>
        ))}
      </section>
    </div>
  )
}

export function StatusBadge({ status }) {
  const { t } = useLang()
  const style = {
    new: 'bg-amber-100 text-amber-800',
    active: 'bg-green-100 text-green-800',
    closed: 'bg-stone-100 text-stone-600',
  }[status]
  return <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full ${style}`}>{t(`h_status_${status}`)}</span>
}

function lastText(m, t) {
  if (!m) return ''
  if (m.type === 'evidence') return `📎 ${t('h_evidence')}`
  if (m.type === 'system') return t(`sys_${m.text}`)
  return (m.from === 'survivor' ? `${t('h_you')}: ` : '') + m.text
}
