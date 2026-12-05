import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLang } from '../LanguageContext'

// Empty in development (Vite proxy sends /api to port 5000).
// After deployment we set VITE_API_URL to the online server.
const API = import.meta.env.VITE_API_URL || ''
const MAX = 2000
const MAX_SHOT = 5 * 1024 * 1024 // 5 MB, same limit as the vault

function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result)
    r.onerror = reject
    r.readAsDataURL(file)
  })
}

// A smaller copy for the AI (faster on slow networks). The ORIGINAL goes to the vault.
async function shrinkForAI(dataUrl) {
  const img = new Image()
  img.src = dataUrl
  await img.decode()
  const k = Math.min(1, 1600 / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * k)
  canvas.height = Math.round(img.height * k)
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.85)
}

// Colour of the result card for each severity
const severityStyle = {
  low: 'bg-green-50 border-green-300 text-green-800',
  medium: 'bg-amber-50 border-amber-300 text-amber-800',
  high: 'bg-orange-50 border-orange-300 text-orange-800',
  urgent: 'bg-rose-50 border-rose-400 text-rose-800',
}

export default function Check() {
  const { lang, t } = useLang()
  const navigate = useNavigate()

  const [text, setText] = useState('')
  const [mode, setMode] = useState('text') // 'text' or 'image'
  const [shot, setShot] = useState(null) // { original, small, name }
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [online, setOnline] = useState(navigator.onLine)

  // Watch the internet connection
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  const canCheck = mode === 'text' ? Boolean(text.trim()) : Boolean(shot)

  async function handleFile(e) {
    const f = e.target.files?.[0]
    e.target.value = '' // allow choosing the same file again
    if (!f) return
    setResult(null)
    setError('')
    if (!f.type.startsWith('image/') || f.size > MAX_SHOT) {
      setShot(null)
      return setError(t('imageTooBig'))
    }
    try {
      const original = await readAsDataURL(f)
      setShot({ original, small: await shrinkForAI(original), name: f.name })
    } catch {
      setShot(null)
      setError(t('chk_cannotRead'))
    }
  }

  async function handleCheck() {
    if (!canCheck || loading) return
    setLoading(true)
    setError('')
    setResult(null)

    // Give up after 60 seconds so she's never stuck waiting
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 60000)

    try {
      const res = await fetch(`${API}/api/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, lang, image: mode === 'image' ? shot.small : undefined }),
        signal: controller.signal,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setResult(data)
    } catch {
      setError(t('errorGeneric'))
    } finally {
      clearTimeout(timer)
      setLoading(false)
    }
  }

  function handleClear() {
    setText('')
    setShot(null)
    setResult(null)
    setError('')
  }

  // Send the checked message to the vault
  function handleSave() {
    navigate('/vault', {
      state: {
        prefill:
          mode === 'image'
            ? { image: shot.original, fileName: shot.name, note: text.trim(), category: result.category, severity: result.severity }
            : { text, category: result.category, severity: result.severity },
      },
    })
  }

  // Offline: send the message to the vault without checking
  function handleSaveOffline() {
    navigate('/vault', {
      state: { prefill: mode === 'image' && shot ? { image: shot.original, fileName: shot.name, note: text.trim() } : { text } },
    })
  }

  // Oromo/Tigrinya → use the AI's local answer if it has one, otherwise Amharic
  const pick = (am, en, local) => {
    if (['om', 'ti'].includes(lang) && (Array.isArray(local) ? local.length : local)) return local
    return lang === 'en' ? en : am
  }
  const explanation =
    result && pick(result.explanation_am, result.explanation_en, result.explanation_local)
  const steps =
    (result && pick(result.next_steps_am, result.next_steps_en, result.next_steps_local)) || []
  const isUrgent = result && ['high', 'urgent'].includes(result.severity)

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-brand-900">{t('checkTitle')}</h1>
      <p className="text-sm text-stone-600">{t('checkIntro')}</p>

      {/* Text or screenshot */}
      <div className="flex gap-2 bg-white rounded-2xl p-1 shadow-soft">
        {['text', 'image'].map((k) => (
          <button
            key={k}
            onClick={() => {
              setMode(k)
              setResult(null)
              setError('')
            }}
            className={`flex-1 py-2.5 rounded-xl font-semibold text-sm transition-colors ${
              mode === k ? 'bg-brand-700 text-white' : 'text-brand-700 hover:bg-brand-50'
            }`}
          >
            {k === 'text' ? `💬 ${t('typeText')}` : `🖼️ ${t('typeImage')}`}
          </button>
        ))}
      </div>

      {mode === 'text' ? (
        <div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, MAX))}
            placeholder={t('placeholder')}
            rows={5}
            className="w-full rounded-2xl border border-brand-100 p-3 focus:outline-none focus:ring-2 focus:ring-brand-300 bg-white"
          />
          <p className="text-right text-xs text-stone-400">{text.length}/{MAX}</p>
        </div>
      ) : (
        <div className="space-y-3">
          <label className="block border-2 border-dashed border-brand-200 rounded-3xl p-5 text-center bg-white cursor-pointer hover:bg-brand-50 transition-colors">
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFile} className="sr-only" />
            {shot ? (
              <>
                <img src={shot.original} alt="" className="max-h-80 mx-auto rounded-2xl border border-brand-100" />
                <p className="text-xs text-stone-500 mt-2">{t('chk_change')}</p>
              </>
            ) : (
              <>
                <p className="text-4xl">🖼️</p>
                <p className="font-semibold text-brand-800 mt-2">{t('chk_pick')}</p>
                <p className="text-xs text-stone-500 mt-1">{t('chk_pickHint')}</p>
              </>
            )}
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 500))}
            placeholder={t('chk_notePlaceholder')}
            rows={2}
            className="w-full rounded-2xl border border-brand-100 p-3 focus:outline-none focus:ring-2 focus:ring-brand-300 bg-white text-sm"
          />
        </div>
      )}

      {/* Buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleCheck}
          disabled={!canCheck || loading || !online}
          className="flex-1 bg-brand-700 text-white font-semibold py-3 rounded-2xl disabled:opacity-50"
        >
          {loading ? t('checking') : t('checkButton')}
        </button>
        <button
          onClick={handleClear}
          className="px-4 py-3 rounded-2xl border border-stone-300 text-stone-700"
        >
          {t('clear')}
        </button>
      </div>

      {/* Offline */}
      {!online && (
        <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-4 text-sm">
          <p className="font-semibold">📡 {t('offlineTitle')}</p>
          <p className="mt-1">{t('offlineText')}</p>
          {canCheck && (
            <button
              onClick={handleSaveOffline}
              className="mt-3 bg-brand-700 text-white font-semibold px-4 py-2 rounded-xl"
            >
              {t('saveForLater')}
            </button>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-rose-50 border border-rose-300 text-rose-800 rounded-2xl p-3 text-sm">
          {error}
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="space-y-3">
          {isUrgent && (
            <div className="bg-rose-50 border-2 border-rose-200 text-rose-900 rounded-3xl p-4">
              <p className="font-bold">🤍 {t('urgentTitle')}</p>
              <p className="text-sm mt-1 leading-relaxed">{t('urgentText')}</p>
              <div className="flex gap-2 mt-3">
                <a href="tel:991" className="flex-1 bg-rose-600 text-white text-center font-bold py-2.5 rounded-2xl">📞 991</a>
                <a href="tel:7711" className="flex-1 bg-rose-600 text-white text-center font-bold py-2.5 rounded-2xl">📞 7711</a>
              </div>
            </div>
          )}

          <div className={`border-2 rounded-2xl p-4 ${severityStyle[result.severity]}`}>
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold">{t(`cat_${result.category}`)}</span>
              <span className="text-sm font-semibold px-3 py-1 rounded-full bg-white/70">
                {t(`sev_${result.severity}`)}
              </span>
            </div>
            <p className="mt-2 text-stone-800">{explanation}</p>
            <p className="mt-1 text-xs text-stone-500">
              {t('confidence')}: {Math.round(result.confidence * 100)}%
            </p>
            {result.language && (
              <p className="text-xs text-stone-500">
                {t('detectedLang')}: {t(`lang_${result.language}`)}
                {['afaan_oromoo', 'tigrinya'].includes(result.language) && ` (${t('beta')})`}
              </p>
            )}
          </div>

          {steps.length > 0 && (
            <div className="bg-white rounded-2xl p-4 shadow-soft">
              <h2 className="font-semibold text-stone-900 mb-2">{t('whatYouCanDo')}</h2>
              <ol className="list-decimal list-inside space-y-1 text-stone-700">
                {steps.map((s, i) => <li key={i}>{s}</li>)}
              </ol>
            </div>
          )}

          {result.category !== 'safe' && (
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                className="flex-1 bg-brand-700 text-white font-semibold py-3 rounded-2xl"
              >
                {t('saveEvidence')}
              </button>
              <Link
                to="/takedown"
                className="flex-1 border-2 border-brand-700 text-brand-700 text-center font-semibold py-3 rounded-2xl"
              >
                {t('howToReport')}
              </Link>
            </div>
          )}

          <p className="text-xs text-stone-500 text-center">ℹ️ {t('aiDisclaimer')}</p>
        </div>
      )}
    </div>
  )
}
