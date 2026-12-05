import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../LanguageContext'

const timeOf = (iso, lang) =>
  new Date(iso).toLocaleTimeString(lang === 'am' ? 'am-ET' : 'en-GB', { hour: '2-digit', minute: '2-digit' })

const dayOf = (iso, lang) => new Date(iso).toLocaleDateString(lang === 'am' ? 'am-ET' : 'en-GB')

// The list of messages. `me` is 'survivor' or 'pro'.
export function MessageList({ messages, evidence, me, otherReadAt, otherTyping, onViewEvidence }) {
  const { t, lang } = useLang()
  const bottom = useRef(null)

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, otherTyping])

  let lastDay = ''
  return (
    <div className="space-y-2">
      {messages.map((m) => {
        const day = dayOf(m.at, lang)
        const showDay = day !== lastDay
        lastDay = day
        const mine = m.from === me
        const read = mine && otherReadAt && otherReadAt >= m.at

        return (
          <div key={m.id}>
            {showDay && <p className="text-center text-xs text-stone-400 my-3">{day}</p>}

            {m.type === 'system' ? (
              <p className="text-center text-xs text-stone-500 bg-stone-100 rounded-full px-3 py-1 w-fit mx-auto">
                {t(`sys_${m.text}`)}
              </p>
            ) : (
              <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-3 py-2 shadow-soft ${
                    mine ? 'bg-brand-700 text-white rounded-br-sm' : 'bg-white text-stone-900 rounded-bl-sm'
                  }`}
                >
                  {m.type === 'evidence' ? (
                    <EvidenceBubble meta={evidence.find((e) => e.id === m.evidenceId)} mine={mine} onView={onViewEvidence} />
                  ) : (
                    <p className="whitespace-pre-wrap break-words">{m.text}</p>
                  )}
                  <p className={`text-[11px] mt-1 text-right ${mine ? 'text-brand-200' : 'text-stone-400'}`}>
                    {timeOf(m.at, lang)}
                    {mine && <span className="ml-1">{read ? '✓✓' : '✓'}</span>}
                  </p>
                </div>
              </div>
            )}
          </div>
        )
      })}

      {otherTyping && <p className="text-sm text-stone-500 italic">{t('h_typing')}</p>}
      <div ref={bottom} />
    </div>
  )
}

function EvidenceBubble({ meta, mine, onView }) {
  const { t } = useLang()
  if (!meta) return <p className="italic opacity-75">📎 {t('h_evidence')}</p>
  return (
    <div className="space-y-1 text-sm">
      <p className="font-semibold">
        📎 {t('h_evidence')} · {meta.type === 'image' ? t('typeImage') : t('typeText')}
      </p>
      <p className="opacity-90">
        {meta.platform}
        {meta.incidentDate ? ` · ${meta.incidentDate}` : ''}
      </p>
      <p className="text-xs opacity-80">{meta.hashOk ? `🔏 ${t('h_fingerprintOk')}` : `⚠️ ${t('h_fingerprintBad')}`}</p>
      <button
        onClick={() => onView(meta.id)}
        className={`text-xs underline ${mine ? 'text-white' : 'text-brand-700'}`}
      >
        {t('h_view')}
      </button>
    </div>
  )
}

// The text box at the bottom
export function Composer({ onSend, onTyping, disabled, extra }) {
  const { t } = useLang()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    const value = text.trim()
    if (!value || busy) return
    setBusy(true)
    setError('')
    try {
      await onSend(value)
      setText('')
    } catch {
      setError(t('h_notSent'))
    }
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="space-y-1">
      {error && <p className="text-xs text-rose-600">{error}</p>}
      <div className="flex gap-2 items-end">
        {extra}
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value.slice(0, 2000))
            onTyping?.()
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) submit(e) // Shift+Enter = new line
          }}
          disabled={disabled}
          rows={1}
          placeholder={t('h_messagePlaceholder')}
          className="flex-1 resize-none rounded-2xl border border-brand-100 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-brand-300 disabled:bg-stone-100"
        />
        <button
          disabled={disabled || busy || !text.trim()}
          className="bg-brand-700 text-white rounded-full w-11 h-11 shrink-0 font-bold disabled:opacity-40"
          aria-label={t('h_sendMsg')}
        >
          ➤
        </button>
      </div>
    </form>
  )
}

// Full view of one shared evidence item (loads the picture from the server)
export function EvidenceViewer({ evidenceId, load, onClose }) {
  const { t, lang } = useLang()
  const [item, setItem] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    load(evidenceId).then(setItem).catch(() => setError(true))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [evidenceId])

  return (
    <Modal onClose={onClose}>
      {error && <p className="text-rose-600 text-sm">{t('errorGeneric')}</p>}
      {!item && !error && <p className="text-stone-500 text-sm">...</p>}
      {item && (
        <div className="space-y-2 text-sm">
          <p className="font-semibold text-brand-700">
            {item.platform}
            {item.category ? ` · ${t(`cat_${item.category}`)}` : ''}
          </p>
          {item.type === 'text' ? (
            <p className="whitespace-pre-wrap bg-stone-50 border rounded-xl p-2">{item.text}</p>
          ) : (
            <img src={item.image} alt="" className="w-full rounded-xl border" />
          )}
          {item.sender && <p className="text-stone-600">👤 {item.sender}</p>}
          {item.note && <p className="text-stone-600">📝 {item.note}</p>}
          <div className="text-xs text-stone-500 space-y-0.5">
            {item.incidentDate && <p>📅 {item.incidentDate}</p>}
            <p>
              {t('h_sharedOn')}: {new Date(item.sharedAt).toLocaleString(lang === 'am' ? 'am-ET' : 'en-GB')}
            </p>
            <p className="font-mono break-all">🔏 SHA-256: {item.hash}</p>
            <p>{item.hashOk ? `✅ ${t('h_fingerprintOk')}` : `⚠️ ${t('h_fingerprintBad')}`}</p>
          </div>
        </div>
      )}
    </Modal>
  )
}

export function Modal({ children, onClose }) {
  const { t } = useLang()
  return (
    <div className="fixed inset-0 z-30 bg-black/50 flex items-end sm:items-center justify-center p-3" onClick={onClose}>
      <div
        className="bg-white rounded-2xl p-4 w-full max-w-md max-h-[85vh] overflow-y-auto space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
        <button onClick={onClose} className="w-full py-2 rounded-2xl border border-stone-300 text-stone-700">
          {t('close')}
        </button>
      </div>
    </div>
  )
}
