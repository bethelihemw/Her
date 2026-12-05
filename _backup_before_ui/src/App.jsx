import { useCallback, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import Calculator from './components/Calculator'
import useAutoLock from './useAutolock'
import Home from './pages/Home'
import Check from './pages/Check'
import Vault from './pages/Vault'
import Takedown from './pages/Takedown'
import Help from './pages/Help'
import HelpPro from './pages/HelpPro'
import HelpChat from './pages/HelpChat'
import ProDashboard from './pages/ProDashboard'
import { VaultSessionProvider } from './VaultSession'
import FakeAccountDetector from './pages/FakeAccountDetector'

const AUTO_LOCK_MS = 2 * 60 * 1000 // 2 minutes

export default function App() {
  // Memory only: a refresh always starts at the calculator
  const [unlocked, setUnlocked] = useState(false)
  const lock = useCallback(() => setUnlocked(false), [])

  const { pathname } = useLocation()
  const isProPage = pathname === '/pro' || pathname.startsWith('/pro/')

  useAutoLock(lock, AUTO_LOCK_MS, unlocked && !isProPage)

  // Professional dashboard: not hidden behind the calculator (DEMO, no login yet)
  if (isProPage) return <ProDashboard />

  if (!unlocked) return <Calculator onUnlock={() => setUnlocked(true)} />

  // The vault key lives in here, so locking (back to the calculator) forgets it
  return (
    <VaultSessionProvider>
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/check" element={<Check />} />
        <Route path="/vault" element={<Vault />} />
        <Route path="/takedown" element={<Takedown />} />
        <Route path="/help" element={<Help />} />
        <Route path="/help/pro/:proId" element={<HelpPro />} />
        <Route path="/help/chat/:caseId" element={<HelpChat />} />
        <Route path="/fake-account-detector" element={<FakeAccountDetector />} />
      </Route>
    </Routes>
    </VaultSessionProvider>
  )
}
