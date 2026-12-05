import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLang, LANGUAGES } from '../LanguageContext'
import { useVaultSession } from '../VaultSession'
import { addCase, listCases } from '../lib/vault'
import { api, caseHeaders } from '../lib/chatApi'
import VaultGate from '../components/VaultGate'
import ProAvatar, { TYPE_ICON } from '../components/chat/ProAvatar'

const MAX_NOTE = 1000
const input =
  'w-full rounded-2xl border border-brand-100 p-3 bg-white focus:outline-none focus:ring-2 focus:ring-brand-300'

export default function HelpPro() {
  return (
    <VaultGate>
      <ProProfile />
    </VaultGate>
  )
}

function ProProfile() {
  const { t } = useLang()
  const { key } = useVaultSession()
  const { proId } = useParams()
  const navigate = useNavigate()
  const [pro, setPro] = useState(undefined)
  const [note, setNote] = useState('')
  const [alias, setAlias] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [existing, setExisting] = useState(undefined) // her open conversation with this person
  const [hadClosed, setHadClosed] = useState(false)

  // Does she already talk to this person? Then continue that conversation.
  useEffect(() => {
    let cancelled = false
    listCases(key).then(async (all) => {
      let open = null
      let closed = false
      for (const s of all.filter((c) => c.proId === proId)) {
        try {
          const d = await api(`/api/cases/${s.caseId}`, { headers: caseHeaders(s) })
          if (d.case.status === 'closed') closed = true
          else if (!open) open = s
        } catch {
          // deleted or unreachable: ignore
        }
      }
      if (!cancelled) {
        setExisting(open)
        setHadClosed(closed)
      }
    })
    return () => {
      cancelled = true
    }
  }, [key, proId])

  useEffect(() => {
    api('/api/pros')
      .then((d) => setPro(d.pros.find((p) => p.id === proId) || null))
      .catch(() => setError(t('h_serverDown')))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proId])

  async function handleSend(e) {
    e.preventDefault()
    if (!note.trim() || busy) return
    setBusy(true)
    setError('')
    try {
      const d = await api('/api/cases', { method: 'POST', body: { proId, note: note.trim(), alias: alias.trim() } })
      // The secret key is saved inside her locked vault, never in plain storage
      await addCase(key, {
        caseId: d.caseId,
        caseKey: d.caseKey,
        proId,
        proName: pro.name,
        createdAt: d.case.createdAt,
      })
      navigate(`/help/chat/${d.caseId}`, { replace: true })
    } catch {
      setError(t('h_serverDown'))
      setBusy(false)
    }
  }

  if (pro === undefined || existing === undefined) return error ? <p className="text-sm text-rose-600">{error}</p> : null
  if (pro === null) return <p className="text-stone-500">{t('h_noMatch')}</p>

  return (
    <div className="space-y-4">
      <Link to="/help" className="text-sm text-brand-700">
        ← {t('h_back')}
      </Link>

      <div className="bg-white rounded-2xl p-4 shadow-soft space-y-3">
        <div className="flex gap-3 items-center">
          <ProAvatar pro={pro} size="w-16 h-16 text-xl" />
          <div>
            <h1 className="text-xl font-bold text-stone-900">{pro.name}</h1>
            <p className="text-sm text-brand-700">
              {TYPE_ICON[pro.type]} {t(`type_${pro.type}`)}
            </p>
            <p className={`text-xs ${pro.online ? 'text-green-700' : 'text-stone-400'}`}>
              {pro.online ? t('h_online') : t('h_offline')}
            </p>
          </div>
        </div>
        <p className="text-sm text-stone-700">{pro.bio}</p>
        <dl className="text-sm grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
          <dt className="text-stone-500">🏢</dt>
          <dd>{pro.organization}</dd>
          <dt className="text-stone-500">📍</dt>
          <dd>{pro.region}</dd>
          <dt className="text-stone-500">🗣️</dt>
          <dd>{pro.languages.map((l) => LANGUAGES[l]).join(' · ')}</dd>
          <dt className="text-stone-500">🕒</dt>
          <dd>{pro.hours}</dd>
        </dl>
      </div>

      {existing ? (
        <div className="bg-white rounded-2xl p-4 shadow-soft space-y-3">
          <p className="text-sm text-stone-700">{t('h_continueTitle').replace('{name}', pro.name)}</p>
          <button
            onClick={() => navigate(`/help/chat/${existing.caseId}`)}
            className="w-full bg-brand-700 text-white font-semibold py-3 rounded-2xl"
          >
            💬 {t('h_continue')}
          </button>
        </div>
      ) : (
      <form onSubmit={handleSend} className="bg-white rounded-2xl p-4 shadow-soft space-y-3">
        <h2 className="font-semibold">{t('h_requestTitle')}</h2>
        {hadClosed && <p className="text-xs text-stone-500">{t('h_previousClosed')}</p>}
        <label className="block text-sm text-stone-700">
          {t('h_noteLabel')}
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, MAX_NOTE))}
            placeholder={t('h_notePlaceholder')}
            rows={4}
            className={input}
          />
        </label>
        <label className="block text-sm text-stone-700">
          {t('h_aliasLabel')}
          <input value={alias} onChange={(e) => setAlias(e.target.value.slice(0, 40))} placeholder={t('h_aliasPlaceholder')} className={input} />
        </label>

        <p className="text-xs text-stone-500 bg-brand-50 rounded-xl p-2">🔐 {t('h_privacy')}</p>
        {error && <p className="text-sm text-rose-600">{error}</p>}

        <button
          disabled={!note.trim() || busy}
          className="w-full bg-brand-700 text-white font-semibold py-3 rounded-2xl disabled:opacity-50"
        >
          {busy ? t('h_sending') : t('h_sendRequest')}
        </button>
      </form>
      )}
    </div>
  )
}
