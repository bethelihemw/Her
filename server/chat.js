// "Get help" chat between a survivor and a professional.
//
// Who is allowed to see a case (no logins yet):
//  - the survivor: holds a secret case key (sent in the X-Case-Key header).
//    The server only keeps a fingerprint of it, never the key itself.
//  - the professional: DEMO ONLY, says who they are in the X-Pro-Id header.
//    This will be replaced by real login + verification.
//
// Live updates use Server-Sent Events on GET /api/live (no extra packages).
import crypto from 'node:crypto'
import { PROFESSIONALS, findPro } from './professionals.js'
import { store } from './store.js'

const MAX_TEXT = 2000
const MAX_NOTE = 1000
const MAX_IMAGE_CHARS = 8 * 1024 * 1024 // a 5 MB picture is about 7 MB as text
const IMAGE_DATA_URL = /^data:image\/(png|jpe?g|webp|gif);base64,([A-Za-z0-9+/=]+)$/

const now = () => new Date().toISOString()
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex')

function sameSecret(a, b) {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && crypto.timingSafeEqual(x, y)
}

// ---------- Live updates ----------
const listeners = new Set() // { res, caseId?, proId? }

function send(res, event, data) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
}

// Tell everyone who is watching this case (her + the professional)
function notifyCase(c, event, data) {
  for (const l of listeners) {
    if (l.caseId === c.id || l.proId === c.proId) send(l.res, event, { caseId: c.id, ...data })
  }
}

function notifyAll(event, data) {
  for (const l of listeners) send(l.res, event, data)
}

// ---------- What we send back ----------
function publicPro(p) {
  return { ...p, online: store.isOnline(p.id) }
}

function publicCase(c) {
  const p = findPro(c.proId)
  return {
    id: c.id,
    status: c.status, // new | active | closed
    alias: c.alias,
    createdAt: c.createdAt,
    lastAt: c.lastAt,
    readAt: c.readAt, // { survivor, pro }: when each side last read
    pro: p ? { id: p.id, name: p.name, type: p.type, online: store.isOnline(p.id) } : null,
  }
}

function caseSummary(c) {
  const last = c.messages[c.messages.length - 1]
  const unread = c.messages.filter((m) => m.from === 'survivor' && m.at > (c.readAt.pro || '')).length
  return {
    ...publicCase(c),
    unread,
    lastMessage: last ? { from: last.from, type: last.type, text: last.text?.slice(0, 80) || '', at: last.at } : null,
  }
}

// ---------- Access checks ----------
function whoIs(req, c) {
  const key = req.get('x-case-key')
  if (key && sameSecret(sha256(key), c.keyHash)) return 'survivor'
  const proId = req.get('x-pro-id')
  if (proId && proId === c.proId) return 'pro'
  return null
}

// Loads the case and checks access. Returns null (and answers) if not allowed.
function openCase(req, res, onlyRole) {
  const c = store.getCase(req.params.id)
  const role = c && whoIs(req, c)
  if (!c || !role) {
    res.status(404).json({ error: 'not-found' })
    return null
  }
  if (onlyRole && role !== onlyRole) {
    res.status(403).json({ error: 'not-allowed' })
    return null
  }
  return { c, role }
}

function addMessage(c, from, fields) {
  const msg = store.addMessage(c.id, { id: crypto.randomUUID(), from, at: now(), ...fields })
  notifyCase(c, 'message', { message: msg })
  return msg
}

// ---------- Routes ----------
export function registerChat(app) {
  // List of professionals (with who is online)
  app.get('/api/pros', (req, res) => {
    res.json({ pros: PROFESSIONALS.map(publicPro) })
  })

  // Professional goes online / offline (DEMO: no login)
  app.post('/api/pros/:id/online', (req, res) => {
    const p = findPro(req.params.id)
    if (!p || req.get('x-pro-id') !== p.id) return res.status(403).json({ error: 'not-allowed' })
    store.setOnline(p.id, req.body?.online)
    notifyAll('pros', { pros: PROFESSIONALS.map(publicPro) })
    res.json({ pro: publicPro(p) })
  })

  // Her: open a new case with a professional
  app.post('/api/cases', (req, res) => {
    const p = findPro(req.body?.proId)
    const note = String(req.body?.note || '').trim()
    const alias = String(req.body?.alias || '').trim().slice(0, 40)
    if (!p) return res.status(400).json({ error: 'unknown-professional' })
    if (!note) return res.status(400).json({ error: 'empty-note' })
    if (note.length > MAX_NOTE) return res.status(400).json({ error: 'note-too-long' })

    const caseKey = crypto.randomBytes(32).toString('base64url')
    const c = {
      id: crypto.randomUUID(),
      keyHash: sha256(caseKey),
      proId: p.id,
      alias: alias || null,
      status: 'new',
      createdAt: now(),
      lastAt: now(),
      readAt: { survivor: now(), pro: null },
      messages: [],
      evidence: [],
    }
    store.addCase(c)
    addMessage(c, 'survivor', { type: 'text', text: note })
    notifyCase(c, 'case', { case: caseSummary(c) })
    // The key is given ONCE. Her phone keeps it inside the locked vault.
    res.status(201).json({ caseId: c.id, caseKey, case: publicCase(c) })
  })

  // Both: read a case with all its messages
  app.get('/api/cases/:id', (req, res) => {
    const ok = openCase(req, res)
    if (!ok) return
    const { c, role } = ok
    res.json({ role, case: publicCase(c), messages: c.messages, evidence: c.evidence })
  })

  // Both: send a message
  app.post('/api/cases/:id/messages', (req, res) => {
    const ok = openCase(req, res)
    if (!ok) return
    const { c, role } = ok
    const text = String(req.body?.text || '').trim()
    if (!text) return res.status(400).json({ error: 'empty' })
    if (text.length > MAX_TEXT) return res.status(400).json({ error: 'too-long' })
    if (c.status === 'closed') return res.status(409).json({ error: 'closed' })
    if (role === 'pro' && c.status === 'new') return res.status(409).json({ error: 'accept-first' })
    const msg = addMessage(c, role, { type: 'text', text })
    store.updateCase(c.id, { readAt: { ...c.readAt, [role]: msg.at } })
    if (role === 'survivor') notifyCase(c, 'case', { case: caseSummary(c) })
    res.status(201).json({ message: msg })
  })

  // Both: "is typing…"
  app.post('/api/cases/:id/typing', (req, res) => {
    const ok = openCase(req, res)
    if (!ok) return
    notifyCase(ok.c, 'typing', { from: ok.role })
    res.json({ ok: true })
  })

  // Both: "I have read everything up to now"
  app.post('/api/cases/:id/read', (req, res) => {
    const ok = openCase(req, res)
    if (!ok) return
    const { c, role } = ok
    const readAt = { ...c.readAt, [role]: now() }
    store.updateCase(c.id, { readAt })
    notifyCase(c, 'read', { readAt })
    if (role === 'pro') notifyCase(c, 'case', { case: caseSummary(c) })
    res.json({ readAt })
  })

  // Her: share one item from her vault
  app.post('/api/cases/:id/evidence', (req, res) => {
    const ok = openCase(req, res, 'survivor')
    if (!ok) return
    const { c } = ok
    if (c.status === 'closed') return res.status(409).json({ error: 'closed' })

    const item = req.body?.item || {}
    const clean = {
      type: item.type === 'image' ? 'image' : 'text',
      platform: String(item.platform || '').slice(0, 40),
      sender: String(item.sender || '').slice(0, 200),
      incidentDate: String(item.incidentDate || '').slice(0, 10),
      note: String(item.note || '').slice(0, 1000),
      category: item.category ? String(item.category).slice(0, 30) : null,
      severity: item.severity ? String(item.severity).slice(0, 20) : null,
      savedAt: String(item.savedAt || now()).slice(0, 40),
      hash: String(item.hash || '').slice(0, 64),
    }

    // Check the fingerprint again here, so the professional knows it was not changed
    if (clean.type === 'text') {
      clean.text = String(item.text || '').slice(0, 20000)
      if (!clean.text) return res.status(400).json({ error: 'empty' })
      clean.hashOk = sha256(clean.text) === clean.hash
    } else {
      const image = String(item.image || '')
      const match = image.length <= MAX_IMAGE_CHARS && image.match(IMAGE_DATA_URL)
      if (!match) return res.status(400).json({ error: 'bad-image' })
      clean.image = image
      clean.fileName = String(item.fileName || '').slice(0, 120)
      clean.hashOk = sha256(Buffer.from(match[2], 'base64')) === clean.hash
    }

    const id = crypto.randomUUID()
    const sharedAt = now()
    if (!store.saveEvidence(id, { id, ...clean, sharedAt })) return res.status(500).json({ error: 'save-failed' })
    const meta = {
      id,
      type: clean.type,
      platform: clean.platform,
      incidentDate: clean.incidentDate,
      category: clean.category,
      hash: clean.hash,
      hashOk: clean.hashOk,
      sharedAt,
    }
    store.updateCase(c.id, { evidence: [...c.evidence, meta] })
    notifyCase(c, 'evidence', { evidence: meta })
    const msg = addMessage(c, 'survivor', { type: 'evidence', evidenceId: id })
    notifyCase(c, 'case', { case: caseSummary(c) })
    res.status(201).json({ evidence: meta, message: msg })
  })

  // Both: open one shared evidence item (with the picture)
  app.get('/api/cases/:id/evidence/:eid', (req, res) => {
    const ok = openCase(req, res)
    if (!ok) return
    if (!ok.c.evidence.some((e) => e.id === req.params.eid)) return res.status(404).json({ error: 'not-found' })
    const item = store.readEvidence(req.params.eid)
    if (!item) return res.status(404).json({ error: 'not-found' })
    res.json({ item })
  })

  // Professional: accept or close a case
  for (const [action, status, from, systemText] of [
    ['accept', 'active', ['new'], 'accepted'],
    ['close', 'closed', ['new', 'active'], 'closed'],
  ]) {
    app.post(`/api/cases/:id/${action}`, (req, res) => {
      const ok = openCase(req, res, 'pro')
      if (!ok) return
      const { c } = ok
      if (!from.includes(c.status)) return res.status(409).json({ error: 'wrong-status' })
      store.updateCase(c.id, { status })
      addMessage(c, 'system', { type: 'system', text: systemText })
      notifyCase(c, 'case', { case: caseSummary(c) })
      res.json({ case: publicCase(c) })
    })
  }

  // Her: delete the conversation everywhere (server + professional's dashboard)
  app.delete('/api/cases/:id', (req, res) => {
    const ok = openCase(req, res, 'survivor')
    if (!ok) return
    const { c } = ok
    notifyCase(c, 'deleted', {})
    store.deleteCase(c.id)
    res.json({ ok: true })
  })

  // Professional: my cases
  app.get('/api/pro/:id/cases', (req, res) => {
    const p = findPro(req.params.id)
    if (!p || req.get('x-pro-id') !== p.id) return res.status(403).json({ error: 'not-allowed' })
    const cases = store.casesForPro(p.id).map(caseSummary).sort((a, b) => b.lastAt.localeCompare(a.lastAt))
    res.json({ pro: publicPro(p), cases })
  })

  // Live updates. Her: X-Case-Id + X-Case-Key. Professional: X-Pro-Id.
  app.get('/api/live', (req, res) => {
    const listener = { res }
    const caseId = req.get('x-case-id')
    const proId = req.get('x-pro-id')
    if (caseId) {
      const c = store.getCase(caseId)
      if (!c || whoIs(req, c) !== 'survivor') return res.status(404).json({ error: 'not-found' })
      listener.caseId = caseId
    } else if (proId && findPro(proId)) {
      listener.proId = proId
    } else {
      return res.status(403).json({ error: 'not-allowed' })
    }

    res.set({
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    })
    res.flushHeaders()
    send(res, 'hello', { ok: true })
    listeners.add(listener)

    const ping = setInterval(() => res.write(': ping\n\n'), 25000)
    req.on('close', () => {
      clearInterval(ping)
      listeners.delete(listener)
    })
  })
}
