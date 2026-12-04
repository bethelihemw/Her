import { GoogleGenAI, Type } from '@google/genai'
import { SYSTEM_PROMPT } from './prompt.js'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

// Models to try, in order (set in .env)
const MODELS = (process.env.GEMINI_MODELS || 'gemini-2.5-flash')
  .split(',')
  .map((m) => m.trim())
  .filter(Boolean)

// Extra answer languages for the app's Oromo / Tigrinya mode
const LANG_NAMES = { om: 'Afaan Oromoo', ti: 'Tigrinya' }

// The exact shape of every answer
const schema = {
  type: Type.OBJECT,
  properties: {
    category: {
      type: Type.STRING,
      enum: ['safe', 'insult', 'harassment', 'threat', 'sextortion', 'hate'],
    },
    severity: { type: Type.STRING, enum: ['low', 'medium', 'high', 'urgent'] },
    confidence: { type: Type.NUMBER },
    language: {
      type: Type.STRING,
      enum: ['amharic', 'afaan_oromoo', 'tigrinya', 'english', 'mixed', 'other'],
    },
    explanation_am: { type: Type.STRING },
    explanation_en: { type: Type.STRING },
    next_steps_am: { type: Type.ARRAY, items: { type: Type.STRING } },
    next_steps_en: { type: Type.ARRAY, items: { type: Type.STRING } },
    // Only filled when the app is in Oromo or Tigrinya
    explanation_local: { type: Type.STRING },
    next_steps_local: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    'category', 'severity', 'confidence', 'language',
    'explanation_am', 'explanation_en',
    'next_steps_am', 'next_steps_en',
  ],
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

async function askModel(model, text, uiLang) {
  const extra = LANG_NAMES[uiLang]
    ? `\nThe user's app language is ${LANG_NAMES[uiLang]}. Also write explanation_local and next_steps_local in ${LANG_NAMES[uiLang]}.`
    : ''

  const response = await ai.models.generateContent({
    model,
    contents: `Message to analyse:\n"""${text}"""`,
    config: {
      systemInstruction: SYSTEM_PROMPT + extra,
      responseMimeType: 'application/json',
      responseSchema: schema,
      temperature: 0.2, // low = consistent answers
    },
  })
  return JSON.parse(response.text)
}

// Try each model; if one is busy, retry once, then move to the next
export async function checkMessage(text, uiLang) {
  let lastError
  for (const model of MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        return await askModel(model, text, uiLang)
      } catch (err) {
        lastError = err
        // Log Google's error only, never the message text
        console.error(`Model ${model} failed (try ${attempt}): ${String(err.message).slice(0, 150)}`)
        const busy = /503|UNAVAILABLE|429|RESOURCE_EXHAUSTED/i.test(err.message)
        if (!busy) break // other errors: go straight to the next model
        await wait(1000 * attempt)
      }
    }
  }
  throw lastError
}
