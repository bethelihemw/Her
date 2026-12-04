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
      className="bg-red-600 text-white font-bold px-4 py-2 rounded-full shadow active:scale-95"
    >
      ✕ {t('quickExit')}
    </button>
  )
}