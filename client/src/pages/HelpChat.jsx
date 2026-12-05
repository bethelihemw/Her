import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLang } from '../LanguageContext'
import { useVaultSession } from '../VaultSession'
import { listCases, removeCase } from '../lib/vault'
import { caseHeaders } from '../lib/chatApi'
import VaultGate from '../components/VaultGate'
import useCaseChat from '../components/chat/useCaseChat'
import { MessageList, Composer, EvidenceViewer } from '../components/chat/ChatParts'
import SharePicker from '../components/chat/SharePicker'
import ProAvatar, { TYPE_ICON } from '../components/chat/ProAvatar'
import { StatusBadge } from './Help'

export default function HelpChat() {
  return (
    <VaultGate>
      <FindCase />
    </VaultGate>
  )
}

// Find this conversation's secret key in her vault
function FindCase() {
  const { t } = useLang()
  const { key } = useVaultSession()
  const { caseId } = useParams()
  const [saved, setSaved] = useState(undefined)

  useEffect(() => {
    listCases(key).then((all) => setSaved(all.find((c) => c.caseId === caseId) || null))
  }, [key, caseId])

  if (saved === undefined) return null
  if (saved === null) {
    return (
      <div className="space-y-3">
        <p className="text-stone-600">{t('h_chatGone')}</p>
        <Link to="/help" className="text-brand-700">← {t('h_back')}</Link>
      </div>
    )
  }
  return <Chat saved={saved} />
}

function Chat({ saved }) {
  const { t } = useLang()
  const { key } = useVaultSession()
  const navigate = useNavigate()
  const headers = useMemo(() => caseHeaders(saved), [saved])
  const { chat, status, connected, otherTyping, send, typing, shareEvidence, remove, loadEvidence } = useCaseChat(
    saved.caseId,
    headers,
    'survivor'
  )
  const [sharing, setSharing] = useState(false)
  const [viewing, setViewing] = useState(null)
  const [menu, setMenu] = useState(false)

  async function handleDelete() {
    setMenu(false)
    if (!window.confirm(t('h_confirmDeleteChat'))) return
    try {
      await remove()
    } catch {
      // already deleted on the server: still forget it on the phone
    }
    await removeCase(key, saved.caseId)
    navigate('/help', { replace: true })
  }

  async function forget() {
    await removeCase(key, saved.caseId)
    navigate('/help', { replace: true })
  }

  if (status === 'gone') {
    return (
      <div className="space-y-3 text-center py-8">
        <p className="text-stone-600">{t('h_chatGone')}</p>
        <button onClick={forget} className="bg-brand-700 text-white px-4 py-2 rounded-2xl">
          {t('h_remove')}
        </button>
      </div>
    )
  }
  if (status === 'error') return <p className="text-sm text-rose-600">{t('h_serverDown')}</p>
  if (!chat) return null

  const c = chat.case
  const pro = c.pro || { name: saved.proName, type: '', online: false }
  const closed = c.status === 'closed'

  return (
    <div className="flex flex-col gap-3">
      {/* Who she is talking to */}
      <div className="flex items-center gap-3 bg-white rounded-2xl p-3 shadow-soft">
        <Link to="/help" className="text-brand-700 text-xl px-1" aria-label={t('h_back')}>
          ←
        </Link>
        <ProAvatar pro={pro} size="w-10 h-10 text-sm" />
        <div className="flex-1 min-w-0">
          <p className="font-semibold truncate">{pro.name}</p>
          <p className="text-xs text-stone-500">
            {TYPE_ICON[pro.type]} {pro.type && t(`type_${pro.type}`)} · {pro.online ? t('h_online') : t('h_offline')}
          </p>
        </div>
        <StatusBadge status={c.status} />
        <div className="relative">
          <button onClick={() => setMenu(!menu)} className="px-2 text-xl text-stone-600" aria-label="menu">
            ⋮
          </button>
          {menu && (
            <div className="absolute right-0 mt-1 bg-white border rounded-2xl shadow-lg z-20 w-52">
              <button onClick={handleDelete} className="w-full text-left px-3 py-2 text-sm text-rose-600">
                🗑️ {t('h_deleteChat')}
              </button>
            </div>
          )}
        </div>
      </div>

      {!connected && <p className="text-xs text-center text-stone-400">{t('h_reconnecting')}</p>}
      {c.status === 'new' && (
        <p className="text-sm bg-amber-50 border border-amber-200 rounded-2xl p-3">
          ⏳ {t('h_waiting').replace('{name}', pro.name)}
        </p>
      )}

      <div className="min-h-[40vh]">
        <MessageList
          messages={chat.messages}
          evidence={chat.evidence}
          me="survivor"
          otherReadAt={c.readAt?.pro}
          otherTyping={otherTyping}
          onViewEvidence={setViewing}
        />
      </div>

      {closed ? (
        <p className="text-sm text-center text-stone-500 bg-stone-100 rounded-2xl p-3">{t('h_closedNotice')}</p>
      ) : (
        <div className="sticky bottom-14 md:bottom-0 bg-cream pt-2 pb-2">
          <Composer
            onSend={send}
            onTyping={typing}
            extra={
              <button
                type="button"
                onClick={() => setSharing(true)}
                className="w-11 h-11 shrink-0 rounded-full border border-brand-300 bg-white text-xl"
                aria-label={t('h_shareEvidence')}
                title={t('h_shareEvidence')}
              >
                📎
              </button>
            }
          />
        </div>
      )}

      {sharing && (
        <SharePicker cryptoKey={key} proName={pro.name} onShare={shareEvidence} onClose={() => setSharing(false)} />
      )}
      {viewing && <EvidenceViewer evidenceId={viewing} load={loadEvidence} onClose={() => setViewing(null)} />}
    </div>
  )
}
