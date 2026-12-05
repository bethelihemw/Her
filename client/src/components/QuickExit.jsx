import { useEffect } from 'react'
import { useLang } from '../LanguageContext'

const SAFE_URL = 'https://www.google.com/search?q=weather+addis+ababa'

export function quickExit() {
  try {
    sessionStorage.clear()
  } catch {}
  // replace() = the Back button can't return to this page
  window.location.replace(SAFE_URL)
}

// Calm dark pill instead of bright red: easy to find for her,
// but it doesn't draw the eye of someone looking over her shoulder.
export default function QuickExit() {
  const { t } = useLang()

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') quickExit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <button
      onClick={quickExit}
      className="bg-stone-800 text-white font-semibold text-sm px-3.5 py-2 rounded-full shadow-soft active:scale-95 transition whitespace-nowrap"
    >
      ✕ {t('quickExit')}
    </button>
  )
}
