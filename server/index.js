import './env.js' // must be FIRST so the key loads before anything else
import express from 'express'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import { checkMessage } from './checker.js'
import { registerChat } from './chat.js'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'

const app = express()

// Online hosts (Render etc.) sit behind a proxy: needed so the rate limit
// sees each person's real address instead of treating everyone as one
app.set('trust proxy', 1)

if (!process.env.GEMINI_API_KEY) {
  console.error('❌ GEMINI_API_KEY is missing. Create server/.env (see .env.example).')
}

app.use(cors())
// Shared evidence can contain a picture, so chat requests may be bigger
app.use('/api/cases', express.json({ limit: '8mb' }))
// The checker can receive a screenshot
app.use('/api/check', express.json({ limit: '6mb' }))
app.use(express.json({ limit: '20kb' }))

// Bad JSON: return a clean error and never print the message
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid request format.' })
  }
  next(err)
})

// Max 20 checks per minute per person, so nobody can abuse your free key
app.use('/api/check', rateLimit({ windowMs: 60 * 1000, limit: 20 }))
// Chat sends many small requests (messages, typing, read ticks)
app.use(['/api/cases', '/api/pros', '/api/pro'], rateLimit({ windowMs: 60 * 1000, limit: 600 }))

app.get('/api/health', (req, res) => res.json({ ok: true }))

app.post('/api/check', async (req, res) => {
  const text = (req.body?.text || '').trim()

  // Optional screenshot, sent as a data URL (data:image/jpeg;base64,...)
  let image = null
  if (req.body?.image) {
    const m = String(req.body.image).match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/)
    if (!m || m[2].length > 5.5 * 1024 * 1024) {
      return res.status(400).json({ error: 'This picture cannot be checked. Please try a smaller screenshot.' })
    }
    image = { mimeType: m[1], data: m[2] }
  }

  if (!text && !image) {
    return res.status(400).json({ error: 'Please paste a message or choose a screenshot.' })
  }
  if (text.length > 2000) {
    return res.status(400).json({ error: 'Message too long (max 2000 characters).' })
  }

  try {
    // Only Oromo or Tigrinya need an extra local answer
    const uiLang = ['om', 'ti'].includes(req.body?.lang) ? req.body.lang : null
    const result = await checkMessage(text, uiLang, image)
    res.json(result)
  } catch (err) {
    // Log the error only, NEVER the message itself (privacy)
    console.error('AI check failed:', err.message)
    res.status(502).json({
      error: 'The checker is not available right now. If you feel unsafe, call 7711.',
    })
  }
})

// "Get help" chat with professionals
registerChat(app)

// Serve the built website (client/dist) from this same server,
// so the app and the checker share one web address
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const CLIENT_DIST = path.join(__dirname, '..', 'client', 'dist')
if (existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST))
  // Any other page (/vault, /check...) gets the app; React picks the page
  app.get(/^(?!\/api\/).*/, (req, res) => res.sendFile(path.join(CLIENT_DIST, 'index.html')))
}

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`GuardHer server on ${PORT}`))