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
    // Covers the whole window (no page colour can show around it)
    <div className="fixed inset-0 overflow-y-auto bg-gray-900">
      {/* Centred both ways on every screen, like a normal calculator app */}
      <div className="min-h-full flex items-center justify-center p-4">
      <div className="w-full max-w-[20rem] sm:max-w-[22rem] sm:bg-gray-800/60 sm:rounded-[2rem] sm:p-5 sm:shadow-2xl">
        <div
          className={`text-right text-white font-light px-2 pb-4 min-h-[5rem] flex items-end justify-end break-all leading-none ${
            (expr || '0').length > 14 ? 'text-3xl' : (expr || '0').length > 9 ? 'text-4xl' : 'text-6xl'
          }`}
        >
          {expr || '0'}
        </div>

        <div className="grid grid-cols-4 gap-3">
          {KEYS.map((k) => (
            <button
              key={k}
              onClick={() => press(k)}
              className={`rounded-2xl text-2xl font-medium active:scale-95 active:brightness-125 transition select-none
                ${k === '0' ? 'col-span-2' : ''}
                ${k === '=' ? 'row-span-2' : 'h-14 sm:h-16'}
                ${['÷', '×', '−', '+', '='].includes(k) ? 'bg-orange-500 text-white'
                  : ['C', '⌫'].includes(k) ? 'bg-gray-400 text-gray-900'
                  : 'bg-gray-700 text-white'}`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>
      </div>

      {/* First-time explanation */}
      {showIntro && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-6">
          <div className="bg-cream rounded-3xl p-6 max-w-sm space-y-3 shadow-2xl gh-fade">
            <h2 className="text-xl font-bold text-brand-800">🛡️ {t('introTitle')}</h2>
            <p className="text-gray-700">{t('introText')}</p>
            <button onClick={closeIntro} className="w-full bg-brand-700 text-white font-semibold py-3 rounded-2xl">
              {t('introOk')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}