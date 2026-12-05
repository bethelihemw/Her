import { createContext, useContext, useState } from 'react'
import { texts, LANGUAGES } from './translations'

export { LANGUAGES }

const LanguageContext = createContext()

function getSavedLang() {
  try {
    const saved = localStorage.getItem('lang')
    return texts[saved] ? saved : 'am'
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

  // Current language → Amharic → English → the key itself
  const t = (key) => texts[lang]?.[key] ?? texts.am[key] ?? texts.en[key] ?? key

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLang = () => useContext(LanguageContext)
// import { createContext, useContext, useState } from 'react'

// const texts = {
//   en: {
//         introTitle: 'GuardHer is hidden',
//     introText: 'To protect you, GuardHer looks like a calculator. To open it, type 1234 and press =. It returns to the calculator after 2 minutes without use.',
//     introOk: 'I understand',
//     tagline: 'Your private shield against online abuse',
//     privacyNote: 'Nothing you do here is stored on our servers.',
//     checkTitle: 'Check a message',
//     checkDesc: 'Find out if a message is harassment or a threat',
//     vaultTitle: 'Evidence vault',
//     vaultDesc: 'Save screenshots safely, only on your phone',
//     takedownTitle: 'Report & take down',
//     takedownDesc: 'Step-by-step help to report abuse',
//     quickExit: 'Quick exit',
//     helpline: 'Need help now? Call 7711 (free GBV helpline)',
//     comingSoon: 'Coming soon',
//         checkIntro: 'Paste the message you received. It is checked, then forgotten — we never save it.',
//     placeholder: 'Paste the message here...',
//     checkButton: 'Check message',
//     checking: 'Checking...',
//     clear: 'Clear',
//     whatYouCanDo: 'What you can do',
//     saveEvidence: '🔒 Save as evidence',
//     howToReport: '📢 How to report',
//     urgentTitle: 'You may be in danger',
//     urgentText: 'If you feel unsafe right now, call the police on 991 or the GBV helpline 7711.',
//     aiDisclaimer: 'This is an AI suggestion and can be wrong. You know your situation best.',
//     errorGeneric: 'Something went wrong. Please try again. If you feel unsafe, call 7711.',
//     confidence: 'Confidence',
//     cat_safe: 'Safe', cat_insult: 'Insult', cat_harassment: 'Harassment',
//     cat_threat: 'Threat', cat_sextortion: 'Sextortion', cat_hate: 'Hate speech',
//     sev_low: 'Low', sev_medium: 'Medium', sev_high: 'High', sev_urgent: 'Urgent',
//         vaultIntro: 'Everything here is encrypted with your passcode and stays only on this phone.',
//     createPass: 'Create a passcode',
//     createPassHelp: 'At least 6 characters. If you forget it, nobody can recover your evidence — not even us.',
//     passcode: 'Passcode',
//     confirmPass: 'Repeat passcode',
//     passTooShort: 'Passcode must be at least 6 characters.',
//     passNoMatch: 'Passcodes do not match.',
//     createVault: 'Create vault',
//     unlockTitle: 'Enter your passcode',
//     unlock: 'Unlock',
//     wrongPass: 'Wrong passcode.',
//     lock: '🔒 Lock',
//     addEvidence: '+ Add evidence',
//     noEvidence: 'No evidence saved yet.',
//     wipeAll: 'Delete everything',
//     confirmWipe: 'Delete ALL evidence and the passcode? This cannot be undone.',
//     confirmDelete: 'Delete this evidence?',
//     unsupported: 'The vault needs a secure (https) connection. Open the app on localhost or the online link.',
//     typeText: 'Text',
//     typeImage: 'Screenshot',
//     messageText: 'Message text',
//     imageTooBig: 'Image is too large (max 5 MB).',
//     platform: 'Platform',
//     platformOther: 'Other',
//     sender: 'Sender (username or phone)',
//     incidentDate: 'Date it happened',
//     note: 'Note (optional)',
//     save: 'Save',
//     saving: 'Saving...',
//     cancel: 'Cancel',
//     savedOn: 'Saved',
//     fingerprint: 'Fingerprint',
//     delete: 'Delete',
//         takedownIntro: 'Choose where the abuse happened and follow the steps. Save evidence before you report or block.',
//     beforeTitle: '⚠️ Save evidence first',
//     beforeText: 'After you report or block, the messages may disappear. Save screenshots in the vault first.',
//     openVault: '🔒 Open vault',
//     stepsFor: 'Steps for',
//     escalateTitle: 'Get more help',
//     policeName: 'Police',
//     policeDesc: 'If you are threatened or in danger. Bring your evidence report.',
//     ewlaName: 'EWLA legal aid',
//     ewlaDesc: 'Free legal advice for women.',
//     helplineName: 'GBV helpline',
//     helplineDesc: 'Free support line.',
//     nciiTitle: 'Intimate photos shared or threatened?',
//     nciiText: 'StopNCII.org makes a fingerprint of your photo on your own phone — the photo never leaves your device — and partner platforms like Facebook, Instagram and TikTok use it to block the image. Under 18? Use Take It Down.',
//     exportReport: '📄 Evidence report',
//     reportTitle: 'GuardHer Evidence Report',
//     reportGenerated: 'Generated',
//     reportItems: 'Items',
//     reportWarning: 'This report is NOT encrypted. Share it only with the police or your lawyer, and delete it from your phone afterwards.',
//     reportHashNote: 'Each fingerprint (SHA-256) was calculated when the evidence was saved. If the content had been changed, the fingerprint would be different.',
//     printSave: '🖨️ Print / Save as PDF',
//     close: 'Close',
//         detectedLang: 'Language',
//     beta: 'beta',
//     lang_amharic: 'Amharic', lang_afaan_oromoo: 'Afaan Oromoo', lang_tigrinya: 'Tigrinya',
//     lang_english: 'English', lang_mixed: 'Mixed', lang_other: 'Other',
//         offlineTitle: 'You are offline',
//     offlineText: 'Checking needs internet. You can save this message in your vault now and check it later.',
//     saveForLater: '🔒 Save to vault',
//         blockTipTitle: '🛡️ Before you block him',
//     blockTipText: 'Blocking or reporting can sometimes make an abuser angrier. If he knows where you live or has threatened you, talk to 7711 or someone you trust first. GuardHer never contacts him or tells him anything.',
//   },

//   am: {  
//         blockTipTitle: '🛡️ ብሎክ ከማድረግሽ በፊት',
//     blockTipText: 'ብሎክ ወይም ሪፖርት ማድረግ አንዳንድ ጊዜ ጥቃት አድራሹን ሊያስቆጣ ይችላል። የምትኖሪበትን ቦታ የሚያውቅ ከሆነ ወይም ከዛተብሽ መጀመሪያ 7711 ወይም የምታምኚውን ሰው አነጋግሪ። GuardHer እሱን በፍጹም አያገኘውም፤ ምንም አይነግረውም።', 
//         offlineTitle: 'ኢንተርኔት የለም',
//     offlineText: 'መልዕክት ለመፈተሽ ኢንተርኔት ያስፈልጋል። አሁን በማስቀመጫሽ ውስጥ አስቀምጪና በኋላ ፈትሺው።',
//     saveForLater: '🔒 በማስቀመጫ ውስጥ አስቀምጪ',
//         detectedLang: 'ቋንቋ',
//     beta: 'ሙከራ',
//     lang_amharic: 'አማርኛ', lang_afaan_oromoo: 'አፋን ኦሮሞ', lang_tigrinya: 'ትግርኛ',
//     lang_english: 'እንግሊዝኛ', lang_mixed: 'ቅይጥ', lang_other: 'ሌላ', 
//         introTitle: 'GuardHer ተደብቋል',
//     introText: 'አንቺን ለመጠበቅ GuardHer ካልኩሌተር ይመስላል። ለመክፈት 1234 ጽፈሽ = ንኪ። ለ2 ደቂቃ ካልተጠቀምሽበት ወደ ካልኩሌተር ይመለሳል።',
//     introOk: 'ገብቶኛል',
//     takedownIntro: 'ጥቃቱ የተፈጸመበትን መድረክ ምረጪና ደረጃዎቹን ተከተዪ። ሪፖርት ወይም ብሎክ ከማድረግሽ በፊት ማስረጃ አስቀምጪ።',
//     beforeTitle: '⚠️ መጀመሪያ ማስረጃ አስቀምጪ',
//     beforeText: 'ሪፖርት ወይም ብሎክ ካደረግሽ በኋላ መልዕክቶቹ ሊጠፉ ይችላሉ። መጀመሪያ ስክሪንሾቶቹን በማስቀመጫው ውስጥ አስቀምጪ።',
//     openVault: '🔒 ማስቀመጫውን ክፈቺ',
//     stepsFor: 'ደረጃዎች ለ',
//     escalateTitle: 'ተጨማሪ እርዳታ',
//     policeName: 'ፖሊስ',
//     policeDesc: 'ዛቻ ከደረሰብሽ ወይም አደጋ ላይ ከሆንሽ። የማስረጃ ሪፖርትሽን ይዘሽ ሂጂ።',
//     ewlaName: 'የኢትዮጵያ ሴት የሕግ ባለሙያዎች ማኅበር (EWLA)',
//     ewlaDesc: 'ለሴቶች ነጻ የሕግ ምክር።',
//     helplineName: 'የጾታዊ ጥቃት የእርዳታ መስመር',
//     helplineDesc: 'ነጻ የድጋፍ መስመር።',
//     nciiTitle: 'የግል ፎቶሽ ተሰራጭቷል ወይም ሊሰራጭ ነው?',
//     nciiText: 'StopNCII.org የፎቶሽን አሻራ በራስሽ ስልክ ላይ ይሰራል — ፎቶው ከስልክሽ አይወጣም — እንደ Facebook፣ Instagram እና TikTok ያሉ መድረኮችም ምስሉን ለማገድ ይጠቀሙበታል። ከ18 ዓመት በታች ከሆንሽ Take It Down ተጠቀሚ።',
//     exportReport: '📄 የማስረጃ ሪፖርት',
//     reportTitle: 'የGuardHer የማስረጃ ሪፖርት',
//     reportGenerated: 'የተዘጋጀው',
//     reportItems: 'ብዛት',
//     reportWarning: 'ይህ ሪፖርት አልተቆለፈም። ለፖሊስ ወይም ለጠበቃሽ ብቻ አጋሪ፤ ከዚያ ከስልክሽ አጥፊው።',
//     reportHashNote: 'እያንዳንዱ አሻራ (SHA-256) ማስረጃው ሲቀመጥ የተሰላ ነው። ይዘቱ ቢቀየር ኖሮ አሻራው ይለያል።',
//     printSave: '🖨️ አትሚ / PDF አድርገሽ አስቀምጪ',
//     close: 'ዝጊ',
//         vaultIntro: 'እዚህ ያለው ሁሉ በሚስጥራዊ ቁጥርሽ ተቆልፎ በዚህ ስልክ ላይ ብቻ ይቀመጣል።',
//     createPass: 'ሚስጥራዊ ቁጥር ፍጠሪ',
//     createPassHelp: 'ቢያንስ 6 ፊደል ወይም ቁጥር። ከረሳሽው ማንም — እኛም ጭምር — ማስረጃሽን መመለስ አይችልም።',
//     passcode: 'ሚስጥራዊ ቁጥር',
//     confirmPass: 'ሚስጥራዊ ቁጥሩን ድገሚ',
//     passTooShort: 'ሚስጥራዊ ቁጥሩ ቢያንስ 6 መሆን አለበት።',
//     passNoMatch: 'ሚስጥራዊ ቁጥሮቹ አይመሳሰሉም።',
//     createVault: 'ማስቀመጫ ፍጠሪ',
//     unlockTitle: 'ሚስጥራዊ ቁጥርሽን አስገቢ',
//     unlock: 'ክፈቺ',
//     wrongPass: 'የተሳሳተ ሚስጥራዊ ቁጥር።',
//     lock: '🔒 ቆልፊ',
//     addEvidence: '+ ማስረጃ ጨምሪ',
//     noEvidence: 'እስካሁን ምንም ማስረጃ አልተቀመጠም።',
//     wipeAll: 'ሁሉንም አጥፊ',
//     confirmWipe: 'ሁሉንም ማስረጃ እና ሚስጥራዊ ቁጥሩን ልታጠፊ ነው? ይህ አይመለስም።',
//     confirmDelete: 'ይህን ማስረጃ ልታጠፊ ነው?',
//     unsupported: 'ማስቀመጫው ደህንነቱ የተጠበቀ (https) ግንኙነት ይፈልጋል።',
//     typeText: 'ጽሑፍ',
//     typeImage: 'ስክሪንሾት',
//     messageText: 'የመልዕክቱ ጽሑፍ',
//     imageTooBig: 'ምስሉ በጣም ትልቅ ነው (ከ5 MB መብለጥ የለበትም)።',
//     platform: 'መድረክ',
//     platformOther: 'ሌላ',
//     sender: 'ላኪው (የተጠቃሚ ስም ወይም ስልክ)',
//     incidentDate: 'የተፈጸመበት ቀን',
//     note: 'ማስታወሻ (አማራጭ)',
//     save: 'አስቀምጪ',
//     saving: 'በማስቀመጥ ላይ...',
//     cancel: 'ሰርዢ',
//     savedOn: 'የተቀመጠው',
//     fingerprint: 'አሻራ',
//     delete: 'አጥፊ',
//     tagline: 'ከኦንላይን ጥቃት የሚጠብቅሽ የግል ጋሻ',
//     privacyNote: 'እዚህ የምታደርጊው ምንም ነገር በኛ ሰርቨር ላይ አይቀመጥም።',
//     checkTitle: 'መልዕክት ፈትሺ',
//     checkDesc: 'መልዕክቱ ትንኮሳ ወይም ዛቻ መሆኑን እወቂ',
//     vaultTitle: 'የማስረጃ ማስቀመጫ',
//     vaultDesc: 'ማስረጃዎችን በስልክሽ ላይ ብቻ በደህንነት አስቀምጪ',
//     takedownTitle: 'ሪፖርት አድርጊ እና አስወግጂ',
//     takedownDesc: 'ጥቃቱን ደረጃ በደረጃ ሪፖርት ለማድረግ',
//     quickExit: 'በፍጥነት ውጪ',
//     helpline: 'አሁን እርዳታ ትፈልጊያለሽ? 7711 ደውዪ (ነጻ)',
//     comingSoon: 'በቅርቡ',
//         checkIntro: 'የደረሰሽን መልዕክት እዚህ ለጥፊ። ከተፈተሸ በኋላ ይረሳል — አናስቀምጠውም።',
//     placeholder: 'መልዕክቱን እዚህ ለጥፊ...',
//     checkButton: 'መልዕክቱን ፈትሺ',
//     checking: 'በመፈተሽ ላይ...',
//     clear: 'አጽጂ',
//     whatYouCanDo: 'ማድረግ የምትችዪው',
//     saveEvidence: '🔒 እንደ ማስረጃ አስቀምጪ',
//     howToReport: '📢 እንዴት ሪፖርት ማድረግ እንደሚቻል',
//     urgentTitle: 'አደጋ ላይ ልትሆኚ ትችያለሽ',
//     urgentText: 'አሁን ደህንነት ካልተሰማሽ ለፖሊስ 991 ወይም ለ7711 ደውዪ።',
//     aiDisclaimer: 'ይህ የAI ግምት ነው፤ ሊሳሳት ይችላል። ሁኔታሽን ከማንም በላይ የምታውቂው አንቺ ነሽ።',
//     errorGeneric: 'ችግር ተፈጥሯል። እንደገና ሞክሪ። ደህንነት ካልተሰማሽ 7711 ደውዪ።',
//     confidence: 'እርግጠኝነት',
//     cat_safe: 'ችግር የለውም', cat_insult: 'ስድብ', cat_harassment: 'ትንኮሳ',
//     cat_threat: 'ዛቻ', cat_sextortion: 'ወሲባዊ ማስፈራሪያ', cat_hate: 'የጥላቻ ንግግር',
//     sev_low: 'ዝቅተኛ', sev_medium: 'መካከለኛ', sev_high: 'ከፍተኛ', sev_urgent: 'አስቸኳይ',
//   },
// }

// const LanguageContext = createContext()

// function getSavedLang() {
//   try {
//     return localStorage.getItem('lang') || 'am'
//   } catch {
//     return 'am'
//   }
// }

// export function LanguageProvider({ children }) {
//   const [lang, setLangState] = useState(getSavedLang)

//   const setLang = (newLang) => {
//     setLangState(newLang)
//     try {
//       localStorage.setItem('lang', newLang)
//     } catch {}
//   }

//   // t('key') returns the text in the current language
//   const t = (key) => texts[lang][key] ?? texts.en[key] ?? key

//   return (
//     <LanguageContext.Provider value={{ lang, setLang, t }}>
//       {children}
//     </LanguageContext.Provider>
//   )
// }

// export const useLang = () => useContext(LanguageContext)