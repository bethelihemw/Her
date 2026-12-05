import { useLang } from '../LanguageContext'

export default function EvidenceReport({ items, onClose }) {
  const { lang, t } = useLang()
  const fmt = (iso) => new Date(iso).toLocaleString(lang === 'am' ? 'am-ET' : 'en-GB')

  // Police read events in order: oldest first
  const sorted = [...items].sort((a, b) => a.incidentDate.localeCompare(b.incidentDate))

  return (
    <div className="space-y-4">
      {/* Buttons and warning: hidden in the printed PDF */}
      <div className="print:hidden space-y-3">
        <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-3 text-sm">
          ⚠️ {t('reportWarning')}
        </div>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="flex-1 bg-brand-700 text-white font-semibold py-3 rounded-2xl">
            {t('printSave')}
          </button>
          <button onClick={onClose} className="px-4 py-3 rounded-2xl border border-stone-300">
            {t('close')}
          </button>
        </div>
      </div>

      {/* The report itself */}
      <div className="bg-white p-4 rounded-2xl print:p-0 print:rounded-none">
        <h1 className="text-xl font-bold">{t('reportTitle')}</h1>
        <p className="text-sm text-stone-600">
          {t('reportGenerated')}: {fmt(new Date().toISOString())} · {t('reportItems')}: {sorted.length}
        </p>
        <p className="text-xs text-stone-500 mt-1">{t('reportHashNote')}</p>

        {sorted.map((item, i) => (
          <div key={item.id} className="border-t mt-4 pt-4 break-inside-avoid">
            <h2 className="font-semibold">
              #{i + 1} · {item.platform}
              {item.category ? ` · ${t(`cat_${item.category}`)}` : ''}
            </h2>
            <table className="text-sm mt-1">
              <tbody>
                <tr><td className="pr-3 text-stone-500">{t('incidentDate')}</td><td>{item.incidentDate}</td></tr>
                <tr><td className="pr-3 text-stone-500">{t('savedOn')}</td><td>{fmt(item.savedAt)}</td></tr>
                {item.sender && <tr><td className="pr-3 text-stone-500">{t('sender')}</td><td>{item.sender}</td></tr>}
                {item.note && <tr><td className="pr-3 text-stone-500">{t('note')}</td><td>{item.note}</td></tr>}
              </tbody>
            </table>

            {item.type === 'text' ? (
              <p className="mt-2 p-2 bg-stone-50 border rounded whitespace-pre-wrap">{item.text}</p>
            ) : (
              <img src={item.image} alt="" className="mt-2 max-h-96 border rounded" />
            )}

            <p className="mt-2 text-xs font-mono break-all">🔏 SHA-256: {item.hash}</p>
          </div>
        ))}
      </div>
    </div>
  )
}