import { useLang } from '../LanguageContext'

export default function Takedown() {
  const { t } = useLang()
  return <h1 className="text-xl font-bold">{t('takedownTitle')} — {t('comingSoon')}</h1>
}