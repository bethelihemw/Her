// Talking to the "Get help" chat server.
const API = import.meta.env.VITE_API_URL || ''

export async function api(path, { method = 'GET', body, headers = {} } = {}) {
  const res = await fetch(API + path, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || 'request-failed')
    err.status = res.status
    throw err
  }
  return data
}

// Her: the secret case key proves the conversation is hers
export const caseHeaders = (saved) => ({ 'X-Case-Id': saved.caseId, 'X-Case-Key': saved.caseKey })

// Professional: DEMO ONLY, no login yet
export const proHeaders = (proId) => ({ 'X-Pro-Id': proId })

// Live updates (Server-Sent Events read with fetch, so we can send headers).
// Calls onEvent(name, data). Reconnects by itself. Returns a stop() function.
export function openLive(headers, onEvent) {
  let stopped = false
  let controller = null

  async function run() {
    while (!stopped) {
      controller = new AbortController()
      try {
        const res = await fetch(`${API}/api/live`, { headers, signal: controller.signal, cache: 'no-store' })
        if (res.status === 404) {
          onEvent('gone', {})
          return
        }
        if (!res.ok || !res.body) throw new Error('live-failed')
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        for (;;) {
          const { value, done } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true }).replace(/\r/g, '')
          let end
          while ((end = buffer.indexOf('\n\n')) >= 0) {
            const chunk = buffer.slice(0, end)
            buffer = buffer.slice(end + 2)
            let event = 'message'
            let data = ''
            for (const line of chunk.split('\n')) {
              if (line.startsWith('event:')) event = line.slice(6).trim()
              else if (line.startsWith('data:')) data += line.slice(5).trim()
            }
            if (data) {
              try {
                onEvent(event, JSON.parse(data))
              } catch {
                // ignore a broken event
              }
            }
          }
        }
      } catch {
        if (stopped) return
      }
      onEvent('disconnected', {})
      await new Promise((r) => setTimeout(r, 2000)) // try again
    }
  }

  run()
  return () => {
    stopped = true
    controller?.abort()
  }
}
