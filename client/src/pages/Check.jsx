import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLang } from '../LanguageContext'

// Empty in development (Vite proxy sends /api to port 5000).
// After deployment we set VITE_API_URL to the online server.
const API = import.meta.env.VITE_API_URL || ''
const MAX = 2000

// Colour of the result card for each severity
const severityStyle = {
  low: 'bg-green-50 border-green-300 text-green-800',
  medium: 'bg-yellow-50 border-yellow-300 text-yellow-800',
  high: 'bg-orange-50 border-orange-300 text-orange-800',
  urgent: 'bg-red-50 border-red-400 text-red-800',
}

export default function Check() {
  const { lang, t } = useLang()
  const navigate = useNavigate()

  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  async function handleCheck() {
    if (!text.trim() || loading) return
    setLoading(true)
    setError('')
    setResult(null)

    // Give up after 30 seconds so she's never stuck waiting
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 30000)

    try {
      const res = await fetch(`${API}/api/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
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
    setResult(null)
    setError('')
  }

  // Send the message to the vault page (built in Phase 5)
  function handleSave() {
    navigate('/vault', {
      state: {
        prefill: { text, category: result.category, severity: result.severity },
      },
    })
  }

  // Pick Amharic or English from the AI answer
  const explanation = lang === 'am' ? result?.explanation_am : result?.explanation_en
  const steps = (lang === 'am' ? result?.next_steps_am : result?.next_steps_en) || []
  const isUrgent = result && ['high', 'urgent'].includes(result.severity)

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-purple-800">{t('checkTitle')}</h1>
      <p className="text-sm text-gray-600">{t('checkIntro')}</p>

      {/* Input box */}
      <div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX))}
          placeholder={t('placeholder')}
          rows={5}
          className="w-full rounded-xl border border-purple-200 p-3 focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white"
        />
        <p className="text-right text-xs text-gray-400">{text.length}/{MAX}</p>
      </div>

      {/* Buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleCheck}
          disabled={!text.trim() || loading}
          className="flex-1 bg-purple-700 text-white font-semibold py-3 rounded-xl disabled:opacity-50"
        >
          {loading ? t('checking') : t('checkButton')}
        </button>
        <button
          onClick={handleClear}
          className="px-4 py-3 rounded-xl border border-gray-300 text-gray-700"
        >
          {t('clear')}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-300 text-red-800 rounded-xl p-3 text-sm">
          {error}
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="space-y-3">
          {isUrgent && (
            <div className="bg-red-600 text-white rounded-xl p-4">
              <p className="font-bold">⚠️ {t('urgentTitle')}</p>
              <p className="text-sm mt-1">{t('urgentText')}</p>
              <div className="flex gap-2 mt-3">
                <a href="tel:991" className="flex-1 bg-white text-red-700 text-center font-bold py-2 rounded-lg">📞 991</a>
                <a href="tel:7711" className="flex-1 bg-white text-red-700 text-center font-bold py-2 rounded-lg">📞 7711</a>
              </div>
            </div>
          )}

          <div className={`border-2 rounded-xl p-4 ${severityStyle[result.severity]}`}>
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold">{t(`cat_${result.category}`)}</span>
              <span className="text-sm font-semibold px-3 py-1 rounded-full bg-white/70">
                {t(`sev_${result.severity}`)}
              </span>
            </div>
            <p className="mt-2 text-gray-800">{explanation}</p>
            <p className="mt-1 text-xs text-gray-500">
              {t('confidence')}: {Math.round(result.confidence * 100)}%
            </p>
          </div>

          {steps.length > 0 && (
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h2 className="font-semibold text-gray-900 mb-2">{t('whatYouCanDo')}</h2>
              <ol className="list-decimal list-inside space-y-1 text-gray-700">
                {steps.map((s, i) => <li key={i}>{s}</li>)}
              </ol>
            </div>
          )}

          {result.category !== 'safe' && (
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                className="flex-1 bg-purple-700 text-white font-semibold py-3 rounded-xl"
              >
                {t('saveEvidence')}
              </button>
              <Link
                to="/takedown"
                className="flex-1 border-2 border-purple-700 text-purple-700 text-center font-semibold py-3 rounded-xl"
              >
                {t('howToReport')}
              </Link>
            </div>
          )}

          <p className="text-xs text-gray-500 text-center">ℹ️ {t('aiDisclaimer')}</p>
        </div>
      )}
    </div>
  )
}