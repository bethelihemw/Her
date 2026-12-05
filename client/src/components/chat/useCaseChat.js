import { useCallback, useEffect, useRef, useState } from 'react'
import { api, openLive } from '../../lib/chatApi'

// Everything one open conversation needs, for her and for the professional.
// Messages live only in memory: closing the screen (or the app locking) forgets them.
export default function useCaseChat(caseId, headers, role) {
  const [chat, setChat] = useState(null) // { case, messages, evidence }
  const [status, setStatus] = useState('loading') // loading | ready | gone | error
  const [connected, setConnected] = useState(false)
  const [otherTyping, setOtherTyping] = useState(false)
  const typingTimer = useRef()
  const lastTypingSent = useRef(0)
  const headersKey = JSON.stringify(headers)

  const markRead = useCallback(() => {
    if (document.hidden) return
    api(`/api/cases/${caseId}/read`, { method: 'POST', headers }).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseId, headersKey])

  const load = useCallback(async () => {
    try {
      const d = await api(`/api/cases/${caseId}`, { headers })
      setChat({ case: d.case, messages: d.messages, evidence: d.evidence })
      setStatus('ready')
      markRead()
    } catch (e) {
      setStatus(e.status === 404 ? 'gone' : 'error')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseId, headersKey, markRead])

  useEffect(() => {
    setChat(null)
    setStatus('loading')
    load()

    const stop = openLive(headers, (event, d) => {
      if (event === 'hello') {
        setConnected(true)
        load() // catch up on anything missed while disconnected
        return
      }
      if (event === 'disconnected') return setConnected(false)
      if (event === 'gone') return setStatus('gone')
      if (event === 'pros') {
        setChat((c) => {
          const p = c && d.pros.find((x) => x.id === c.case.pro?.id)
          return p ? { ...c, case: { ...c.case, pro: { ...c.case.pro, online: p.online } } } : c
        })
        return
      }
      if (d.caseId !== caseId) return // event about another case (professional sees all theirs)

      switch (event) {
        case 'message':
          setChat((c) =>
            c && !c.messages.some((m) => m.id === d.message.id) ? { ...c, messages: [...c.messages, d.message] } : c
          )
          if (d.message.from !== role) {
            setOtherTyping(false)
            markRead()
          }
          break
        case 'evidence':
          setChat((c) =>
            c && !c.evidence.some((e) => e.id === d.evidence.id) ? { ...c, evidence: [...c.evidence, d.evidence] } : c
          )
          break
        case 'read':
          setChat((c) => (c ? { ...c, case: { ...c.case, readAt: d.readAt } } : c))
          break
        case 'case':
          setChat((c) => (c ? { ...c, case: { ...c.case, status: d.case.status, readAt: d.case.readAt } } : c))
          break
        case 'typing':
          if (d.from !== role) {
            setOtherTyping(true)
            clearTimeout(typingTimer.current)
            typingTimer.current = setTimeout(() => setOtherTyping(false), 3500)
          }
          break
        case 'deleted':
          setStatus('gone')
          break
      }
    })

    // Coming back to the screen counts as reading
    const onVisible = () => !document.hidden && markRead()
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      stop()
      clearTimeout(typingTimer.current)
      document.removeEventListener('visibilitychange', onVisible)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseId, headersKey])

  const addMessage = (message) =>
    setChat((c) => (c && !c.messages.some((m) => m.id === message.id) ? { ...c, messages: [...c.messages, message] } : c))

  async function send(text) {
    const d = await api(`/api/cases/${caseId}/messages`, { method: 'POST', headers, body: { text } })
    addMessage(d.message)
  }

  // Tell the other side "typing…", at most every 2.5 seconds
  function typing() {
    const now = Date.now()
    if (now - lastTypingSent.current < 2500) return
    lastTypingSent.current = now
    api(`/api/cases/${caseId}/typing`, { method: 'POST', headers }).catch(() => {})
  }

  async function shareEvidence(item) {
    const d = await api(`/api/cases/${caseId}/evidence`, { method: 'POST', headers, body: { item } })
    setChat((c) => (c && !c.evidence.some((e) => e.id === d.evidence.id) ? { ...c, evidence: [...c.evidence, d.evidence] } : c))
    addMessage(d.message)
  }

  async function action(name) {
    const d = await api(`/api/cases/${caseId}/${name}`, { method: 'POST', headers })
    setChat((c) => (c ? { ...c, case: { ...c.case, status: d.case.status } } : c))
  }

  async function remove() {
    await api(`/api/cases/${caseId}`, { method: 'DELETE', headers })
  }

  const loadEvidence = (eid) => api(`/api/cases/${caseId}/evidence/${eid}`, { headers }).then((d) => d.item)

  return { chat, status, connected, otherTyping, send, typing, shareEvidence, action, remove, loadEvidence, reload: load }
}
