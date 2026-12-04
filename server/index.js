import 'dotenv/config' // must be FIRST so the key loads before anything else
import express from 'express'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import { checkMessage } from './checker.js'

const app = express()

if (!process.env.GEMINI_API_KEY) {
  console.error('❌ GEMINI_API_KEY is missing. Create server/.env (see .env.example).')
}

app.use(cors())
app.use(express.json({ limit: '20kb' }))

// Bad JSON: return a clean error and never print the message
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid request format.' })
  }
  next(err)
})

// Max 20 checks per minute per person, so nobody can abuse your free key
app.use('/api/', rateLimit({ windowMs: 60 * 1000, limit: 20 }))

app.get('/api/health', (req, res) => res.json({ ok: true }))

app.post('/api/check', async (req, res) => {
  const text = (req.body?.text || '').trim()

  if (!text) {
    return res.status(400).json({ error: 'Please paste a message.' })
  }
  if (text.length > 2000) {
    return res.status(400).json({ error: 'Message too long (max 2000 characters).' })
  }

  try {
    // Only Oromo or Tigrinya need an extra local answer
    const uiLang = ['om', 'ti'].includes(req.body?.lang) ? req.body.lang : null
    const result = await checkMessage(text, uiLang)
    res.json(result)
  } catch (err) {
    // Log the error only, NEVER the message itself (privacy)
    console.error('AI check failed:', err.message)
    res.status(502).json({
      error: 'The checker is not available right now. If you feel unsafe, call 7711.',
    })
  }
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`GuardHer server on ${PORT}`))