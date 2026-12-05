import { useEffect, useState } from 'react'
import { useLang } from '../../LanguageContext'
import { listItems } from '../../lib/vault'
import { Modal } from './ChatParts'

// Pick ONE item from the vault, see who will receive it, then confirm.
// Nothing leaves the phone before she presses "Send".
export default function SharePicker({ cryptoKey, proName, onShare, onClose }) {
  const { t } = useLang()
  const [items, setItems] = useState(null)
  const [picked, setPicked] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    listItems(cryptoKey).then(setItems).catch(() => setItems([]))
  }, [cryptoKey])

  async function send() {
    setBusy(true)
    setError('')
    try {
      const { id: _localId, ...item } = picked // the vault's own id stays on the phone
      await onShare(item)
      onClose()
    } catch {
      setError(t('h_notSent'))
      setBusy(false)
    }
  }

  return (
    <Modal onClose={onClose}>
      {!picked ? (
        <>
          <h2 className="font-semibold text-lg">{t('h_pickEvidence')}</h2>
          {items === null && <p className="text-sm text-stone-500">...</p>}
          {items?.length === 0 && <p className="text-sm text-stone-500">{t('h_noVaultItems')}</p>}
          <div className="space-y-2">
            {items?.map((it) => (
              <button
                key={it.id}
                onClick={() => setPicked(it)}
                className="w-full text-left flex gap-3 items-center border border-brand-100 rounded-2xl p-2 hover:bg-brand-50"
              >
                {it.type === 'image' ? (
                  <img src={it.image} alt="" className="w-14 h-14 object-cover rounded-xl border shrink-0" />
                ) : (
                  <span className="w-14 h-14 rounded-xl bg-brand-100 flex items-center justify-center text-2xl shrink-0">💬</span>
                )}
                <div className="min-w-0 text-sm">
                  <p className="font-semibold text-brand-700">{it.platform === 'Other' ? t('platformOther') : it.platform}</p>
                  <p className="text-stone-600 truncate">{it.type === 'text' ? it.text : it.fileName || t('typeImage')}</p>
                  <p className="text-xs text-stone-400">📅 {it.incidentDate}</p>
                </div>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <h2 className="font-semibold text-lg">{t('h_shareConfirmTitle')}</h2>
          {picked.type === 'image' ? (
            <img src={picked.image} alt="" className="w-full rounded-xl border" />
          ) : (
            <p className="whitespace-pre-wrap bg-stone-50 border rounded-xl p-2 text-sm">{picked.text}</p>
          )}
          <p className="text-sm bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-3">
            {t('h_shareConfirm').replace('{name}', proName)}
          </p>
          {error && <p className="text-sm text-rose-600">{error}</p>}
          <div className="flex gap-2">
            <button
              onClick={send}
              disabled={busy}
              className="flex-1 bg-brand-700 text-white font-semibold py-3 rounded-2xl disabled:opacity-50"
            >
              {busy ? t('h_sending') : t('h_shareSend')}
            </button>
            <button onClick={() => setPicked(null)} disabled={busy} className="px-4 py-3 rounded-2xl border border-stone-300">
              {t('h_back')}
            </button>
          </div>
        </>
      )}
    </Modal>
  )
}
