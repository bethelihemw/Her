import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLang, LANGUAGES } from '../LanguageContext'
import { api, openLive, proHeaders } from '../lib/chatApi'
import useCaseChat from '../components/chat/useCaseChat'
import { MessageList, Composer, EvidenceViewer } from '../components/chat/ChatParts'
import EvidenceReport from '../components/EvidenceReport'
import ProAvatar, { TYPE_ICON } from '../components/chat/ProAvatar'
import { StatusBadge } from './Help'

// Professional dashboard at /pro.
// DEMO ONLY: no login yet, the professional picks who they are from the fake list.
export default function ProDashboard() {
  const { t, lang, setLang } = useLang()
  const [pros, setPros] = useState([])
  const [proId, setProId] = useState(() => {
    try {
      return sessionStorage.getItem('demoProId') || ''
    } catch {
      return ''
    }
  })
  const [me, setMe] = useState(null)
  const [cases, setCases] = useState([])
  const [tab, setTab] = useState('new')
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')
  const reloadTimer = useRef()

  const headers = useMemo(() => (proId ? proHeaders(proId) : null), [proId])

  useEffect(() => {
    api('/api/pros')
      .then((d) => setPros(d.pros))
      .catch(() => setError(t('h_serverDown')))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loadCases = useCallback(async () => {
    if (!headers) return
    try {
      const d = await api(`/api/pro/${proId}/cases`, { headers })
      setMe(d.pro)
      setCases(d.cases)
      setError('')
    } catch {
      setError(t('h_serverDown'))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [headers, proId])

  // Live: refresh the inbox when anything happens in one of my cases
  useEffect(() => {
    if (!headers) return
    loadCases()
    const stop = openLive(headers, (event) => {
      if (event === 'typing' || event === 'disconnected') return
      clearTimeout(reloadTimer.current)
      reloadTimer.current = setTimeout(loadCases, 250)
    })
    return () => {
      stop()
      clearTimeout(reloadTimer.current)
    }
  }, [headers, loadCases])

  function pickMe(id) {
    setProId(id)
    setSelected(null)
    setMe(null)
    setCases([])
    try {
      sessionStorage.setItem('demoProId', id)
    } catch {
      // ignore
    }
  }

  async function toggleOnline() {
    const d = await api(`/api/pros/${proId}/online`, { method: 'POST', headers, body: { online: !me.online } })
    setMe(d.pro)
  }

  const counts = { new: 0, active: 0, closed: 0 }
  cases.forEach((c) => counts[c.status]++)
  const shown = cases.filter((c) => c.status === tab)

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-purple-800 text-white">
        <div className="max-w-6xl mx-auto p-3 flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-48">
            <p className="font-bold">🛡️ GuardHer · {t('pro_title')}</p>
            <p className="text-xs text-purple-200">{t('pro_demo')}</p>
          </div>
          <select
            value={proId}
            onChange={(e) => pickMe(e.target.value)}
            className="text-gray-900 rounded-lg px-2 py-1 text-sm"
            aria-label={t('pro_whoAmI')}
          >
            <option value="">{t('pro_whoAmI')}</option>
            {pros.map((p) => (
              <option key={p.id} value={p.id}>
                {TYPE_ICON[p.type]} {p.name}
              </option>
            ))}
          </select>
          {me && (
            <button
              onClick={toggleOnline}
              className={`text-sm px-3 py-1 rounded-full font-semibold ${me.online ? 'bg-green-500' : 'bg-gray-400'}`}
            >
              {me.online ? `● ${t('h_online')}` : `○ ${t('h_offline')}`}
            </button>
          )}
          <select value={lang} onChange={(e) => setLang(e.target.value)} className="text-gray-900 rounded-lg px-2 py-1 text-sm">
            {Object.entries(LANGUAGES).map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </header>

      {error && <p className="max-w-6xl mx-auto w-full p-3 text-sm text-red-600">{error}</p>}

      {!proId ? (
        <p className="text-center text-gray-500 mt-16 px-4">{t('pro_pick')}</p>
      ) : (
        <div className="flex-1 max-w-6xl mx-auto w-full p-3 grid gap-3 md:grid-cols-[320px_1fr]">
          {/* Inbox */}
          <aside className={`space-y-3 ${selected ? 'hidden md:block' : ''}`}>
            <div className="flex bg-white rounded-xl p-1 shadow-sm">
              {['new', 'active', 'closed'].map((k) => (
                <button
                  key={k}
                  onClick={() => setTab(k)}
                  className={`flex-1 text-sm py-1.5 rounded-lg ${tab === k ? 'bg-purple-700 text-white' : 'text-gray-600'}`}
                >
                  {t(`h_status_${k}`)} ({counts[k]})
                </button>
              ))}
            </div>

            {shown.length === 0 && <p className="text-sm text-gray-500 text-center py-6">{t('pro_noCases')}</p>}

            {shown.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelected(c.id)}
                className={`w-full text-left bg-white rounded-xl p-3 shadow-sm border-2 ${
                  selected === c.id ? 'border-purple-500' : 'border-transparent'
                }`}
              >
                <div className="flex justify-between gap-2">
                  <span className="font-semibold truncate">{c.alias || t('h_anonymous')}</span>
                  {c.unread > 0 && (
                    <span className="bg-purple-700 text-white text-xs font-bold rounded-full px-2">{c.unread}</span>
                  )}
                </div>
                <p className="text-sm text-gray-500 truncate">
                  {c.lastMessage?.type === 'evidence'
                    ? `📎 ${t('h_evidence')}`
                    : c.lastMessage?.type === 'system'
                      ? t(`sys_${c.lastMessage.text}`)
                      : c.lastMessage?.text}
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(c.lastAt).toLocaleString(lang === 'am' ? 'am-ET' : 'en-GB')}
                </p>
              </button>
            ))}
          </aside>

          {/* One case */}
          <section className={selected ? '' : 'hidden md:block'}>
            {selected ? (
              <ProCase key={selected} caseId={selected} headers={headers} onBack={() => setSelected(null)} />
            ) : (
              <p className="text-center text-gray-400 mt-16">{t('pro_selectCase')}</p>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

function ProCase({ caseId, headers, onBack }) {
  const { t, lang } = useLang()
  const { chat, status, connected, otherTyping, send, typing, action, loadEvidence } = useCaseChat(caseId, headers, 'pro')
  const [viewing, setViewing] = useState(null)
  const [report, setReport] = useState(null)
  const [busy, setBusy] = useState(false)

  if (status === 'gone') {
    return (
      <div className="bg-white rounded-xl p-6 text-center text-gray-500 space-y-3">
        <p>{t('pro_deleted')}</p>
        <button onClick={onBack} className="text-purple-700">← {t('h_back')}</button>
      </div>
    )
  }
  if (status === 'error') return <p className="text-sm text-red-600">{t('h_serverDown')}</p>
  if (!chat) return null

  const c = chat.case

  async function doAction(name) {
    if (name === 'close' && !window.confirm(t('pro_confirmClose'))) return
    setBusy(true)
    try {
      await action(name)
    } finally {
      setBusy(false)
    }
  }

  async function exportReport() {
    setBusy(true)
    try {
      setReport(await Promise.all(chat.evidence.map((e) => loadEvidence(e.id))))
    } finally {
      setBusy(false)
    }
  }

  // The report replaces the screen, so printing gives a clean PDF
  if (report) {
    return (
      <div className="fixed inset-0 z-40 bg-white overflow-y-auto p-4">
        <div className="max-w-3xl mx-auto">
          <EvidenceReport items={report} onClose={() => setReport(null)} />
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_260px]">
      {/* Chat */}
      <div className="bg-white rounded-xl shadow-sm flex flex-col h-[calc(100vh-7rem)]">
        <div className="flex items-center gap-2 p-3 border-b">
          <button onClick={onBack} className="md:hidden text-purple-700 text-xl px-1">
            ←
          </button>
          <div className="flex-1 min-w-0">
            <p className="font-semibold truncate">{c.alias || t('h_anonymous')}</p>
            <p className="text-xs text-gray-400">
              {t('pro_since')} {new Date(c.createdAt).toLocaleString(lang === 'am' ? 'am-ET' : 'en-GB')}
            </p>
          </div>
          <StatusBadge status={c.status} />
          {c.status === 'new' && (
            <button
              onClick={() => doAction('accept')}
              disabled={busy}
              className="bg-green-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg disabled:opacity-50"
            >
              {t('pro_accept')}
            </button>
          )}
          {c.status !== 'closed' && (
            <button
              onClick={() => doAction('close')}
              disabled={busy}
              className="border border-gray-300 text-sm px-3 py-1.5 rounded-lg disabled:opacity-50"
            >
              {t('pro_close')}
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-3 bg-slate-50">
          {!connected && <p className="text-xs text-center text-gray-400 mb-2">{t('h_reconnecting')}</p>}
          <MessageList
            messages={chat.messages}
            evidence={chat.evidence}
            me="pro"
            otherReadAt={c.readAt?.survivor}
            otherTyping={otherTyping}
            onViewEvidence={setViewing}
          />
        </div>

        <div className="p-3 border-t">
          {c.status === 'new' && <p className="text-xs text-gray-500 mb-2">{t('pro_acceptFirst')}</p>}
          {c.status === 'closed' ? (
            <p className="text-sm text-center text-gray-500">{t('h_closedNotice')}</p>
          ) : (
            <Composer onSend={send} onTyping={typing} disabled={c.status !== 'active'} />
          )}
        </div>
      </div>

      {/* Evidence she shared */}
      <aside className="bg-white rounded-xl shadow-sm p-3 space-y-2 h-fit">
        <h3 className="font-semibold">📎 {t('pro_evidence')} ({chat.evidence.length})</h3>
        {chat.evidence.length === 0 && <p className="text-sm text-gray-500">{t('pro_noEvidence')}</p>}
        {chat.evidence.map((e) => (
          <button
            key={e.id}
            onClick={() => setViewing(e.id)}
            className="w-full text-left text-sm border rounded-lg p-2 hover:bg-purple-50"
          >
            <p className="font-semibold text-purple-700">
              {e.type === 'image' ? '🖼️' : '💬'} {e.platform || '—'}
            </p>
            <p className="text-xs text-gray-500">{e.incidentDate || ''}</p>
            <p className="text-xs">{e.hashOk ? `🔏 ${t('h_fingerprintOk')}` : `⚠️ ${t('h_fingerprintBad')}`}</p>
          </button>
        ))}
        {chat.evidence.length > 0 && (
          <button
            onClick={exportReport}
            disabled={busy}
            className="w-full border-2 border-purple-700 text-purple-700 font-semibold py-2 rounded-xl text-sm disabled:opacity-50"
          >
            {t('exportReport')}
          </button>
        )}
      </aside>

      {viewing && <EvidenceViewer evidenceId={viewing} load={loadEvidence} onClose={() => setViewing(null)} />}
    </div>
  )
}
