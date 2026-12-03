import { GoogleGenAI, Type } from '@google/genai'
import { SYSTEM_PROMPT } from './prompt.js'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
const MODELS = (process.env.GEMINI_MODELS || 'gemini-2.5-flash')
  .split(',')
  .map((m) => m.trim())
  .filter(Boolean)

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

async function askModel(model, text) {
  const response = await ai.models.generateContent({
    model,
    contents: `Message to analyse:\n"""${text}"""`,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: 'application/json',
      responseSchema: schema,
      temperature: 0.2,
    },
  })
  return JSON.parse(response.text)
}

// Try each model; if one is busy, retry once, then move to the next
export async function checkMessage(text) {
  let lastError
  for (const model of MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        return await askModel(model, text)
      } catch (err) {
        lastError = err
        console.error(`Model ${model} failed (try ${attempt})`)
        const busy = /503|UNAVAILABLE|429|RESOURCE_EXHAUSTED/i.test(err.message)
        if (!busy) break // other errors: go straight to next model
        await wait(1000 * attempt)
      }
    }
  }
  throw lastError
}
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
    explanation_am: { type: Type.STRING },
    explanation_en: { type: Type.STRING },
    next_steps_am: { type: Type.ARRAY, items: { type: Type.STRING } },
    next_steps_en: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    'category', 'severity', 'confidence',
    'explanation_am', 'explanation_en',
    'next_steps_am', 'next_steps_en',
  ],
}

