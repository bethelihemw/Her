import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../LanguageContext'
import { useVaultSession } from '../VaultSession'
import { isSetUp, unlockVault } from '../lib/vault'

const input =
  'w-full rounded-2xl border border-brand-100 p-3 bg-white focus:outline-none focus:ring-2 focus:ring-brand-300'

// "Get help" keeps her conversation keys inside the vault,
// so the vault must be open first. Same passcode as the Vault page.
export default function VaultGate({ children }) {
  const { t } = useLang()
  const { key, setKey } = useVaultSession()
  const [ready, setReady] = useState(null) // null = checking
  const [pass, setPass] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!window.crypto?.subtle) return setReady('unsupported')
    isSetUp().then((ok) => setReady(ok ? 'locked' : 'setup'))
  }, [])

  if (key) return children
  if (ready === null) return null

  if (ready === 'unsupported') {
    return <p className="bg-amber-50 border border-amber-300 rounded-2xl p-4 text-sm">{t('unsupported')}</p>
  }

  if (ready === 'setup') {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-extrabold text-brand-900">{t('helpTitle')}</h1>
        <p className="text-sm text-stone-600">{t('h_createVaultFirst')}</p>
        <Link to="/vault" className="block text-center w-full bg-brand-700 text-white font-semibold py-3 rounded-2xl">
          {t('h_goToVault')}
        </Link>
      </div>
    )
  }

  async function handleUnlock(e) {
    e.preventDefault()
    setBusy(true)
    try {
      setKey(await unlockVault(pass))
      setPass('')
    } catch {
      setError(t('wrongPass'))
    }
    setBusy(false)
  }

  return (
    <form onSubmit={handleUnlock} className="space-y-4">
      <h1 className="text-2xl font-extrabold text-brand-900">{t('helpTitle')}</h1>
      <p className="text-sm text-stone-600">{t('h_vaultNeeded')}</p>
      <input
        type="password"
        value={pass}
        onChange={(e) => setPass(e.target.value)}
        placeholder={t('passcode')}
        className={input}
        autoFocus
      />
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <button disabled={busy || !pass} className="w-full bg-brand-700 text-white font-semibold py-3 rounded-2xl disabled:opacity-50">
        {busy ? '...' : t('unlock')}
      </button>
    </form>
  )
}
