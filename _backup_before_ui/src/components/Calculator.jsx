import { useState } from 'react'
import { useLang } from '../LanguageContext'

// Disguise only. The real protection is the vault passcode.
const SECRET = '1234'

const KEYS = ['C', '⌫', '÷', '×', '7', '8', '9', '−', '4', '5', '6', '+', '1', '2', '3', '=', '0', '.']

function getIntroSeen() {
  try {
    return localStorage.getItem('introSeen') === 'yes'
  } catch {
    return true
  }
}

export default function Calculator({ onUnlock }) {
  const { t } = useLang()
  const [expr, setExpr] = useState('')
  const [showIntro, setShowIntro] = useState(!getIntroSeen())

  function closeIntro() {
    setShowIntro(false)
    try {
      localStorage.setItem('introSeen', 'yes')
    } catch {}
  }

  function calculate(text) {
    // Only digits and + - * / . can reach here (from our buttons), so this is safe
    const clean = text.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')
    try {
      const result = Function(`"use strict"; return (${clean})`)()
      return Number.isFinite(result) ? String(Math.round(result * 1e10) / 1e10) : 'Error'
    } catch {
      return 'Error'
    }
  }

  function press(key) {
    if (key === 'C') return setExpr('')
    if (key === '⌫') return setExpr((e) => e.slice(0, -1))
    if (key === '=') {
      if (expr === SECRET) {
        setExpr('')
        onUnlock()
        return
      }
      return setExpr(expr ? calculate(expr) : '')
    }
    setExpr((e) => (e === 'Error' ? key : e + key))
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col justify-end p-4 max-w-md mx-auto">
      <div className="text-right text-white text-5xl font-light p-4 mb-4 break-all min-h-[5rem]">
        {expr || '0'}
      </div>

      <div className="grid grid-cols-4 gap-3">
        {KEYS.map((k) => (
          <button
            key={k}
            onClick={() => press(k)}
            className={`h-16 rounded-2xl text-2xl active:scale-95 transition
              ${k === '0' ? 'col-span-2' : ''}
              ${['÷', '×', '−', '+', '='].includes(k) ? 'bg-orange-500 text-white'
                : ['C', '⌫'].includes(k) ? 'bg-gray-400 text-gray-900'
                : 'bg-gray-700 text-white'}`}
          >
            {k}
          </button>
        ))}
      </div>

      {/* First-time explanation */}
      {showIntro && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl p-6 max-w-sm space-y-3">
            <h2 className="text-xl font-bold text-purple-800">🛡️ {t('introTitle')}</h2>
            <p className="text-gray-700">{t('introText')}</p>
            <button onClick={closeIntro} className="w-full bg-purple-700 text-white font-semibold py-3 rounded-xl">
              {t('introOk')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}