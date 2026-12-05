import { useLang } from '../LanguageContext'

export default function EvidenceCard({ item, onDelete }) {
  const { lang, t } = useLang()
  const savedAt = new Date(item.savedAt).toLocaleString(lang === 'am' ? 'am-ET' : 'en-GB')

  return (
    <div className="bg-white rounded-2xl p-4 shadow-soft space-y-2">
      <div className="flex justify-between items-center text-sm">
        <span className="font-semibold text-brand-700">
          {item.platform === 'Other' ? t('platformOther') : item.platform}
        </span>
        {item.category && (
          <span className="px-2 py-0.5 rounded-full bg-brand-100 text-brand-800 text-xs">
            {t(`cat_${item.category}`)}
          </span>
        )}
      </div>

      {item.type === 'text' ? (
        <p className="text-stone-800 whitespace-pre-wrap">{item.text}</p>
      ) : (
        <img src={item.image} alt="" className="w-full rounded-xl border" />
      )}

      {item.sender && <p className="text-sm text-stone-600">👤 {item.sender}</p>}
      {item.note && <p className="text-sm text-stone-600">📝 {item.note}</p>}

      <div className="text-xs text-stone-400 space-y-0.5">
        <p>📅 {item.incidentDate} · {t('savedOn')}: {savedAt}</p>
        <p className="font-mono break-all">🔏 {t('fingerprint')}: {item.hash.slice(0, 16)}…</p>
      </div>

      <button onClick={() => onDelete(item.id)} className="text-sm text-rose-600">
        {t('delete')}
      </button>
    </div>
  )
}