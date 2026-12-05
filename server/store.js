// Saves conversations in server/data/ on this computer, so they survive a restart.
// Later this file can be swapped for a real database without touching chat.js.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ONLINE_AT_START } from './professionals.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(here, 'data')
const DB_FILE = path.join(DATA_DIR, 'chat.json')
const EVIDENCE_DIR = path.join(DATA_DIR, 'evidence')

fs.mkdirSync(EVIDENCE_DIR, { recursive: true })

let db = { cases: {}, online: Object.fromEntries(ONLINE_AT_START.map((id) => [id, true])) }
try {
  db = { ...db, ...JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) }
  console.log(`💬 Chat: loaded ${Object.keys(db.cases).length} conversation(s) from ${DB_FILE}`)
} catch {
  console.log(`💬 Chat: no saved conversations yet (${DB_FILE})`)
}

// Write to disk shortly after changes (many quick changes = one write)
let timer = null
function writeNow() {
  const json = JSON.stringify(db)
  try {
    // Write a temporary file, then swap it in, so a crash never leaves half a file
    const tmp = DB_FILE + '.tmp'
    fs.writeFileSync(tmp, json)
    fs.renameSync(tmp, DB_FILE)
  } catch (err) {
    // Windows can refuse the swap (antivirus, OneDrive, an open editor): write directly
    try {
      fs.writeFileSync(DB_FILE, json)
    } catch (err2) {
      console.error(`❌ Could not save chats to ${DB_FILE}:`, err2.code || err2.message, '(first error:', err.code || err.message + ')')
    }
  }
}
function save() {
  clearTimeout(timer)
  timer = setTimeout(writeNow, 200)
}

// Save right away if the server is stopped (Ctrl+C) or restarted by --watch
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    clearTimeout(timer)
    writeNow()
    process.exit(0)
  })
}

const evidenceFile = (id) => path.join(EVIDENCE_DIR, `${id.replace(/[^a-zA-Z0-9-]/g, '')}.json`)

export const store = {
  // Professionals online / offline
  isOnline: (proId) => Boolean(db.online[proId]),
  setOnline(proId, online) {
    db.online[proId] = Boolean(online)
    save()
  },

  // Cases (one conversation between her and one professional)
  getCase: (id) => db.cases[id] || null,
  casesForPro: (proId) => Object.values(db.cases).filter((c) => c.proId === proId),
  addCase(c) {
    db.cases[c.id] = c
    save()
  },
  updateCase(id, changes) {
    Object.assign(db.cases[id], changes)
    save()
    return db.cases[id]
  },
  addMessage(caseId, msg) {
    const c = db.cases[caseId]
    c.messages.push(msg)
    c.lastAt = msg.at
    save()
    return msg
  },
  deleteCase(id) {
    const c = db.cases[id]
    if (!c) return
    for (const e of c.evidence) fs.rmSync(evidenceFile(e.id), { force: true })
    delete db.cases[id]
    save()
  },

  // Evidence: the full item (with the picture) is kept in its own file
  saveEvidence(id, item) {
    try {
      fs.writeFileSync(evidenceFile(id), JSON.stringify(item))
      return true
    } catch (err) {
      console.error('❌ Could not save evidence file:', err.code || err.message)
      return false
    }
  },
  readEvidence(id) {
    try {
      return JSON.parse(fs.readFileSync(evidenceFile(id), 'utf8'))
    } catch {
      return null
    }
  },
}
