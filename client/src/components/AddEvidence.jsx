import { useState } from 'react'
import { useLang } from '../LanguageContext'
import { addItem } from '../lib/vault'
import { sha256Hex, bufToB64 } from '../lib/crypto'

const PLATFORMS = ['Telegram', 'Facebook', 'TikTok', 'Instagram', 'WhatsApp', 'SMS', 'Other']
const MAX_IMAGE = 5 * 1024 * 1024 // 5 MB
const input =
  'w-full rounded-2xl border border-brand-100 p-3 bg-white focus:outline-none focus:ring-2 focus:ring-brand-300'

export default function AddEvidence({ cryptoKey, prefill, onSaved, onCancel }) {
  const { t } = useLang()
  // A screenshot sent from "Check a message" opens on the Screenshot tab
  const [type, setType] = useState(prefill?.image ? 'image' : 'text')
  const [text, setText] = useState(prefill?.text || '')
  const [file, setFile] = useState(null)
  const [platform, setPlatform] = useState(prefill?.platform || 'Telegram')
  const [sender, setSender] = useState('')
  const [incidentDate, setIncidentDate] = useState(new Date().toISOString().slice(0, 10))
  const [note, setNote] = useState(prefill?.note || '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function handleFile(e) {
    const f = e.target.files[0]
    if (!f) return
    if (f.size > MAX_IMAGE) {
      setError(t('imageTooBig'))
      setFile(null)
      return
    }
    setError('')
    setFile(f)
  }

  const canSave = type === 'text' ? text.trim() : file || prefill?.image

  async function handleSave() {
    if (!canSave || saving) return
    setSaving(true)
    try {
      const item = {
        type,
        platform,
        sender: sender.trim(),
        incidentDate,
        note: note.trim(),
        category: prefill?.category || null,
        severity: prefill?.severity || null,
        savedAt: new Date().toISOString(),
      }
      if (type === 'text') {
        item.text = text.trim()
        item.hash = await sha256Hex(item.text)
      } else if (file) {
        const buf = await file.arrayBuffer()
        item.hash = await sha256Hex(buf) // fingerprint of the ORIGINAL file
        item.image = `data:${file.type};base64,${bufToB64(buf)}`
        item.fileName = file.name
      } else {
        // The original screenshot she checked (unchanged), fingerprinted the same way
        const b64 = prefill.image.split(',')[1]
        const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
        item.hash = await sha256Hex(bytes.buffer)
        item.image = prefill.image
        item.fileName = prefill.fileName || ''
      }
      await addItem(cryptoKey, item)
      onSaved()
    } catch {
      setError(t('errorGeneric'))
      setSaving(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl p-4 shadow-soft space-y-3">
      {/* Text or screenshot */}
      <div className="flex gap-2">
        {['text', 'image'].map((k) => (
          <button
            key={k}
            onClick={() => setType(k)}
            className={`flex-1 py-2 rounded-xl border ${
              type === k ? 'bg-brand-700 text-white border-brand-700' : 'border-brand-100 text-brand-700'
            }`}
          >
            {k === 'text' ? t('typeText') : t('typeImage')}
          </button>
        ))}
      </div>

      {type === 'text' ? (
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('messageText')}
          rows={4}
          className={input}
        />
      ) : (
        <div className="space-y-2">
          <input type="file" accept="image/*" onChange={handleFile} className="w-full text-sm" />
          {file && (
            <img src={URL.createObjectURL(file)} alt="" className="w-full rounded-xl border" />
          )}
          {!file && prefill?.image && (
            <img src={prefill.image} alt="" className="w-full rounded-xl border" />
          )}
        </div>
      )}

      <label className="block text-sm text-stone-700">
        {t('platform')}
        <select value={platform} onChange={(e) => setPlatform(e.target.value)} className={input}>
          {PLATFORMS.map((p) => (
            <option key={p} value={p}>{p === 'Other' ? t('platformOther') : p}</option>
          ))}
        </select>
      </label>

      <input value={sender} onChange={(e) => setSender(e.target.value)} placeholder={t('sender')} className={input} />

      <label className="block text-sm text-stone-700">
        {t('incidentDate')}
        <input type="date" value={incidentDate} onChange={(e) => setIncidentDate(e.target.value)} className={input} />
      </label>

      <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('note')} rows={2} className={input} />

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <div className="flex gap-2">
        <button
          onClick={handleSave}
          disabled={!canSave || saving}
          className="flex-1 bg-brand-700 text-white font-semibold py-3 rounded-2xl disabled:opacity-50"
        >
          {saving ? t('saving') : t('save')}
        </button>
        <button onClick={onCancel} className="px-4 py-3 rounded-2xl border border-stone-300 text-stone-700">
          {t('cancel')}
        </button>
      </div>
    </div>
  )
}