import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useLang } from '../LanguageContext'
import { isSetUp, setupVault, unlockVault, listItems, deleteItem, wipeVault, listCases } from '../lib/vault'
import { api, caseHeaders } from '../lib/chatApi'
import AddEvidence from '../components/AddEvidence'
import EvidenceCard from '../components/EvidenceCard'
import EvidenceReport from '../components/EvidenceReport'
import { useVaultSession } from '../VaultSession'
const input =
  'w-full rounded-2xl border border-brand-100 p-3 bg-white focus:outline-none focus:ring-2 focus:ring-brand-300'

export default function Vault() {
  const { t } = useLang()
  const location = useLocation()
  const navigate = useNavigate()
  const prefill = location.state?.prefill // message sent from the Check page

  const [status, setStatus] = useState('loading')
  const { key, setKey } = useVaultSession() // memory only, shared with "Get help"
  const [items, setItems] = useState([])
  const [pass, setPass] = useState('')
  const [pass2, setPass2] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [showAdd, setShowAdd] = useState(Boolean(prefill))
  const [showReport, setShowReport] = useState(false)

  useEffect(() => {
    if (!window.crypto?.subtle) {
      setStatus('unsupported')
      return
    }
    isSetUp().then(async (ok) => {
      // Already opened from "Get help"? Then show it open.
      if (ok && key) {
        setItems(await listItems(key))
        setStatus('open')
      } else {
        setStatus(ok ? 'locked' : 'setup')
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function refresh(k = key) {
    setItems(await listItems(k))
  }

  async function handleSetup(e) {
    e.preventDefault()
    if (pass.length < 6) return setError(t('passTooShort'))
    if (pass !== pass2) return setError(t('passNoMatch'))
    setBusy(true)
    const k = await setupVault(pass)
    setKey(k)
    setPass('')
    setPass2('')
    setError('')
    setItems([])
    setStatus('open')
    setBusy(false)
  }

  async function handleUnlock(e) {
    e.preventDefault()
    setBusy(true)
    try {
      const k = await unlockVault(pass)
      setKey(k)
      setPass('')
      setError('')
      await refresh(k)
      setStatus('open')
    } catch {
      setError(t('wrongPass'))
    }
    setBusy(false)
  }

  function handleLock() {
    setKey(null)
    setItems([])
    setStatus('locked')
    setShowReport(false)
  }

  async function handleDelete(id) {
    if (!window.confirm(t('confirmDelete'))) return
    await deleteItem(id)
    await refresh()
  }

  async function handleWipe() {
    // Her conversation keys are locked with the passcode. On the locked screen,
    // a passcode typed in the box lets us delete her conversations too.
    let k = key
    if (!k && pass) {
      try {
        k = await unlockVault(pass)
      } catch {
        return setError(t('wrongPass'))
      }
    }
    if (!window.confirm(t(k ? 'confirmWipe' : 'confirmWipeLocked'))) return

    if (k) {
      setBusy(true)
      const cases = await listCases(k).catch(() => [])
      const results = await Promise.allSettled(
        cases.map((c) => api(`/api/cases/${c.caseId}`, { method: 'DELETE', headers: caseHeaders(c) }))
      )
      setBusy(false)
      // Already gone (404) is fine. Anything else: keep the keys so she can try again.
      if (results.some((r) => r.status === 'rejected' && r.reason?.status !== 404)) {
        window.alert(t('h_wipeFailed'))
        return
      }
    }

    await wipeVault()
    setPass('')
    setKey(null)
    setItems([])
    setStatus('setup')
  }

  async function handleSaved() {
    setShowAdd(false)
    navigate('/vault', { replace: true, state: null }) // clear the prefill
    await refresh()
  }

  if (status === 'loading') return null

  if (status === 'unsupported') {
    return (
      <p className="bg-amber-50 border border-amber-300 rounded-2xl p-4 text-sm">
        {t('unsupported')}
      </p>
    )
  }

  // Setup or locked screen
  if (status === 'setup' || status === 'locked') {
    const isSetup = status === 'setup'
    return (
      <form onSubmit={isSetup ? handleSetup : handleUnlock} className="space-y-4">
        <h1 className="text-2xl font-extrabold text-brand-900">{t('vaultTitle')}</h1>
        <p className="text-sm text-stone-600">{t('vaultIntro')}</p>
        <h2 className="font-semibold">{isSetup ? t('createPass') : t('unlockTitle')}</h2>
        {isSetup && <p className="text-xs text-stone-500">{t('createPassHelp')}</p>}

        <input
          type="password"
          value={pass}
          onChange={(e) => setPass(e.target.value)}
          placeholder={t('passcode')}
          className={input}
          autoFocus
        />
        {isSetup && (
          <input
            type="password"
            value={pass2}
            onChange={(e) => setPass2(e.target.value)}
            placeholder={t('confirmPass')}
            className={input}
          />
        )}

        {error && <p className="text-sm text-rose-600">{error}</p>}

        <button
          disabled={busy || !pass}
          className="w-full bg-brand-700 text-white font-semibold py-3 rounded-2xl disabled:opacity-50"
        >
          {busy ? '...' : isSetup ? t('createVault') : t('unlock')}
        </button>

        {!isSetup && (
          <button type="button" onClick={handleWipe} className="w-full text-sm text-rose-600">
            {t('wipeAll')}
          </button>
        )}
      </form>
    )
  }
  if (showReport) {
    return <EvidenceReport items={items} onClose={() => setShowReport(false)} />
  }
  // Open vault
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-extrabold text-brand-900">{t('vaultTitle')}</h1>
        <button onClick={handleLock} className="text-sm border border-brand-300 text-brand-700 px-3 py-1 rounded-full">
          {t('lock')}
        </button>
      </div>

      {showAdd ? (
        <AddEvidence
          cryptoKey={key}
          prefill={prefill}
          onSaved={handleSaved}
          onCancel={() => setShowAdd(false)}
        />
      ) : (
        <button
          onClick={() => setShowAdd(true)}
          className="w-full bg-brand-700 text-white font-semibold py-3 rounded-2xl"
        >
          {t('addEvidence')}
        </button>
      )}
      {items.length > 0 && !showAdd && (
  <button
    onClick={() => setShowReport(true)}
    className="w-full border-2 border-brand-700 text-brand-700 font-semibold py-3 rounded-2xl"
  >
    {t('exportReport')}
  </button>
)}

      {items.length === 0 && !showAdd && (
        <p className="text-center text-stone-500 text-sm">{t('noEvidence')}</p>
      )}

      {items.map((item) => (
        <EvidenceCard key={item.id} item={item} onDelete={handleDelete} />
      ))}

      <button onClick={handleWipe} className="w-full text-sm text-rose-600 pt-4">
        {t('wipeAll')}
      </button>
    </div>
  )
}