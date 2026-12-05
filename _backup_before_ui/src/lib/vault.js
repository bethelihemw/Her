import localforage from 'localforage'
import { deriveKey, encryptJSON, decryptJSON, randomBytes } from './crypto'

const store = localforage.createInstance({ name: 'guardher' })
const CHECK_TEXT = 'guardher-ok'

export async function isSetUp() {
  return (await store.getItem('meta')) !== null
}

// First time: create the passcode.
// We save a locked "test phrase" so later we can check if a passcode is right.
export async function setupVault(passcode) {
  const salt = randomBytes(16)
  const key = await deriveKey(passcode, salt)
  const check = await encryptJSON(key, CHECK_TEXT)
  await store.setItem('meta', { salt, check })
  await store.setItem('items', [])
  return key
}

// Later: unlock. If the test phrase can't be opened, the passcode is wrong.
export async function unlockVault(passcode) {
  const meta = await store.getItem('meta')
  const key = await deriveKey(passcode, meta.salt)
  try {
    if ((await decryptJSON(key, meta.check)) !== CHECK_TEXT) throw new Error()
  } catch {
    throw new Error('wrong-passcode')
  }
  return key
}

export async function listItems(key) {
  const items = (await store.getItem('items')) || []
  const out = []
  for (const it of items) out.push({ id: it.id, ...(await decryptJSON(key, it)) })
  return out.sort((a, b) => b.savedAt.localeCompare(a.savedAt)) // newest first
}

export async function addItem(key, item) {
  const items = (await store.getItem('items')) || []
  items.push({ id: crypto.randomUUID(), ...(await encryptJSON(key, item)) })
  await store.setItem('items', items)
}

export async function deleteItem(id) {
  const items = (await store.getItem('items')) || []
  await store.setItem('items', items.filter((i) => i.id !== id))
}

export async function wipeVault() {
  await store.clear()
}

// ---------- "Get help" conversations ----------
// The secret key of each conversation is kept here, locked with her passcode.
// Without the passcode, nobody can see that a conversation exists.

export async function listCases(key) {
  const locked = await store.getItem('cases')
  return locked ? decryptJSON(key, locked) : []
}

async function saveCases(key, cases) {
  await store.setItem('cases', await encryptJSON(key, cases))
}

export async function addCase(key, savedCase) {
  const cases = await listCases(key)
  await saveCases(key, [savedCase, ...cases])
}

export async function removeCase(key, caseId) {
  const cases = await listCases(key)
  await saveCases(key, cases.filter((c) => c.caseId !== caseId))
}
