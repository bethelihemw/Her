const enc = new TextEncoder()
const dec = new TextDecoder()

// Random bytes (for salt and IV — explained below)
export const randomBytes = (n) => crypto.getRandomValues(new Uint8Array(n))

// Passcode + salt → strong AES key.
// 310,000 rounds = slow on purpose, so guessing passcodes is very hard.
export async function deriveKey(passcode, salt) {
  const base = await crypto.subtle.importKey(
    'raw', enc.encode(passcode), 'PBKDF2', false, ['deriveKey']
  )
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}

// Lock any object → { iv, data } (unreadable without the key)
export async function encryptJSON(key, obj) {
  const iv = randomBytes(12)
  const data = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj))
  )
  return { iv, data }
}

// Unlock { iv, data } → the original object (fails if the key is wrong)
export async function decryptJSON(key, { iv, data }) {
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data)
  return JSON.parse(dec.decode(plain))
}

// Fingerprint: SHA-256 of text or file bytes → 64-character code
export async function sha256Hex(input) {
  const data = typeof input === 'string' ? enc.encode(input) : input
  const hash = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

// File bytes → base64 text (so an image can be stored inside the locked data)
export function bufToB64(buf) {
  const bytes = new Uint8Array(buf)
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000))
  }
  return btoa(bin)
}