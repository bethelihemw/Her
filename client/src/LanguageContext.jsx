import { createContext, useContext, useState } from 'react'

const texts = {
  en: {
    tagline: 'Your private shield against online abuse',
    privacyNote: 'Nothing you do here is stored on our servers.',
    checkTitle: 'Check a message',
    checkDesc: 'Find out if a message is harassment or a threat',
    vaultTitle: 'Evidence vault',
    vaultDesc: 'Save screenshots safely, only on your phone',
    takedownTitle: 'Report & take down',
    takedownDesc: 'Step-by-step help to report abuse',
    quickExit: 'Quick exit',
    helpline: 'Need help now? Call 7711 (free GBV helpline)',
    comingSoon: 'Coming soon',
        checkIntro: 'Paste the message you received. It is checked, then forgotten — we never save it.',
    placeholder: 'Paste the message here...',
    checkButton: 'Check message',
    checking: 'Checking...',
    clear: 'Clear',
    whatYouCanDo: 'What you can do',
    saveEvidence: '🔒 Save as evidence',
    howToReport: '📢 How to report',
    urgentTitle: 'You may be in danger',
    urgentText: 'If you feel unsafe right now, call the police on 991 or the GBV helpline 7711.',
    aiDisclaimer: 'This is an AI suggestion and can be wrong. You know your situation best.',
    errorGeneric: 'Something went wrong. Please try again. If you feel unsafe, call 7711.',
    confidence: 'Confidence',
    cat_safe: 'Safe', cat_insult: 'Insult', cat_harassment: 'Harassment',
    cat_threat: 'Threat', cat_sextortion: 'Sextortion', cat_hate: 'Hate speech',
    sev_low: 'Low', sev_medium: 'Medium', sev_high: 'High', sev_urgent: 'Urgent',
        vaultIntro: 'Everything here is encrypted with your passcode and stays only on this phone.',
    createPass: 'Create a passcode',
    createPassHelp: 'At least 6 characters. If you forget it, nobody can recover your evidence — not even us.',
    passcode: 'Passcode',
    confirmPass: 'Repeat passcode',
    passTooShort: 'Passcode must be at least 6 characters.',
    passNoMatch: 'Passcodes do not match.',
    createVault: 'Create vault',
    unlockTitle: 'Enter your passcode',
    unlock: 'Unlock',
    wrongPass: 'Wrong passcode.',
    lock: '🔒 Lock',
    addEvidence: '+ Add evidence',
    noEvidence: 'No evidence saved yet.',
    wipeAll: 'Delete everything',
    confirmWipe: 'Delete ALL evidence and the passcode? This cannot be undone.',
    confirmDelete: 'Delete this evidence?',
    unsupported: 'The vault needs a secure (https) connection. Open the app on localhost or the online link.',
    typeText: 'Text',
    typeImage: 'Screenshot',
    messageText: 'Message text',
    imageTooBig: 'Image is too large (max 5 MB).',
    platform: 'Platform',
    platformOther: 'Other',
    sender: 'Sender (username or phone)',
    incidentDate: 'Date it happened',
    note: 'Note (optional)',
    save: 'Save',
    saving: 'Saving...',
    cancel: 'Cancel',
    savedOn: 'Saved',
    fingerprint: 'Fingerprint',
    delete: 'Delete',
  },
  am: {
        vaultIntro: 'እዚህ ያለው ሁሉ በሚስጥራዊ ቁጥርሽ ተቆልፎ በዚህ ስልክ ላይ ብቻ ይቀመጣል።',
    createPass: 'ሚስጥራዊ ቁጥር ፍጠሪ',
    createPassHelp: 'ቢያንስ 6 ፊደል ወይም ቁጥር። ከረሳሽው ማንም — እኛም ጭምር — ማስረጃሽን መመለስ አይችልም።',
    passcode: 'ሚስጥራዊ ቁጥር',
    confirmPass: 'ሚስጥራዊ ቁጥሩን ድገሚ',
    passTooShort: 'ሚስጥራዊ ቁጥሩ ቢያንስ 6 መሆን አለበት።',
    passNoMatch: 'ሚስጥራዊ ቁጥሮቹ አይመሳሰሉም።',
    createVault: 'ማስቀመጫ ፍጠሪ',
    unlockTitle: 'ሚስጥራዊ ቁጥርሽን አስገቢ',
    unlock: 'ክፈቺ',
    wrongPass: 'የተሳሳተ ሚስጥራዊ ቁጥር።',
    lock: '🔒 ቆልፊ',
    addEvidence: '+ ማስረጃ ጨምሪ',
    noEvidence: 'እስካሁን ምንም ማስረጃ አልተቀመጠም።',
    wipeAll: 'ሁሉንም አጥፊ',
    confirmWipe: 'ሁሉንም ማስረጃ እና ሚስጥራዊ ቁጥሩን ልታጠፊ ነው? ይህ አይመለስም።',
    confirmDelete: 'ይህን ማስረጃ ልታጠፊ ነው?',
    unsupported: 'ማስቀመጫው ደህንነቱ የተጠበቀ (https) ግንኙነት ይፈልጋል።',
    typeText: 'ጽሑፍ',
    typeImage: 'ስክሪንሾት',
    messageText: 'የመልዕክቱ ጽሑፍ',
    imageTooBig: 'ምስሉ በጣም ትልቅ ነው (ከ5 MB መብለጥ የለበትም)።',
    platform: 'መድረክ',
    platformOther: 'ሌላ',
    sender: 'ላኪው (የተጠቃሚ ስም ወይም ስልክ)',
    incidentDate: 'የተፈጸመበት ቀን',
    note: 'ማስታወሻ (አማራጭ)',
    save: 'አስቀምጪ',
    saving: 'በማስቀመጥ ላይ...',
    cancel: 'ሰርዢ',
    savedOn: 'የተቀመጠው',
    fingerprint: 'አሻራ',
    delete: 'አጥፊ',
    tagline: 'ከኦንላይን ጥቃት የሚጠብቅሽ የግል ጋሻ',
    privacyNote: 'እዚህ የምታደርጊው ምንም ነገር በኛ ሰርቨር ላይ አይቀመጥም።',
    checkTitle: 'መልዕክት ፈትሺ',
    checkDesc: 'መልዕክቱ ትንኮሳ ወይም ዛቻ መሆኑን እወቂ',
    vaultTitle: 'የማስረጃ ማስቀመጫ',
    vaultDesc: 'ማስረጃዎችን በስልክሽ ላይ ብቻ በደህንነት አስቀምጪ',
    takedownTitle: 'ሪፖርት አድርጊ እና አስወግጂ',
    takedownDesc: 'ጥቃቱን ደረጃ በደረጃ ሪፖርት ለማድረግ',
    quickExit: 'በፍጥነት ውጪ',
    helpline: 'አሁን እርዳታ ትፈልጊያለሽ? 7711 ደውዪ (ነጻ)',
    comingSoon: 'በቅርቡ',
        checkIntro: 'የደረሰሽን መልዕክት እዚህ ለጥፊ። ከተፈተሸ በኋላ ይረሳል — አናስቀምጠውም።',
    placeholder: 'መልዕክቱን እዚህ ለጥፊ...',
    checkButton: 'መልዕክቱን ፈትሺ',
    checking: 'በመፈተሽ ላይ...',
    clear: 'አጽጂ',
    whatYouCanDo: 'ማድረግ የምትችዪው',
    saveEvidence: '🔒 እንደ ማስረጃ አስቀምጪ',
    howToReport: '📢 እንዴት ሪፖርት ማድረግ እንደሚቻል',
    urgentTitle: 'አደጋ ላይ ልትሆኚ ትችያለሽ',
    urgentText: 'አሁን ደህንነት ካልተሰማሽ ለፖሊስ 991 ወይም ለ7711 ደውዪ።',
    aiDisclaimer: 'ይህ የAI ግምት ነው፤ ሊሳሳት ይችላል። ሁኔታሽን ከማንም በላይ የምታውቂው አንቺ ነሽ።',
    errorGeneric: 'ችግር ተፈጥሯል። እንደገና ሞክሪ። ደህንነት ካልተሰማሽ 7711 ደውዪ።',
    confidence: 'እርግጠኝነት',
    cat_safe: 'ችግር የለውም', cat_insult: 'ስድብ', cat_harassment: 'ትንኮሳ',
    cat_threat: 'ዛቻ', cat_sextortion: 'ወሲባዊ ማስፈራሪያ', cat_hate: 'የጥላቻ ንግግር',
    sev_low: 'ዝቅተኛ', sev_medium: 'መካከለኛ', sev_high: 'ከፍተኛ', sev_urgent: 'አስቸኳይ',
  },
}

const LanguageContext = createContext()

function getSavedLang() {
  try {
    return localStorage.getItem('lang') || 'am'
  } catch {
    return 'am'
  }
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(getSavedLang)

  const setLang = (newLang) => {
    setLangState(newLang)
    try {
      localStorage.setItem('lang', newLang)
    } catch {}
  }

  // t('key') returns the text in the current language
  const t = (key) => texts[lang][key] ?? texts.en[key] ?? key

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLang = () => useContext(LanguageContext)