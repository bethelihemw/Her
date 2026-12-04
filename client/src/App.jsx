import { useCallback, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Calculator from './components/Calculator'
import useAutoLock from './useAutoLock'
import Home from './pages/Home'
import Check from './pages/Check'
import Vault from './pages/Vault'
import Takedown from './pages/Takedown'

const AUTO_LOCK_MS = 2 * 60 * 1000 // 2 minutes

export default function App() {
  // Memory only: a refresh always starts at the calculator
  const [unlocked, setUnlocked] = useState(false)
  const lock = useCallback(() => setUnlocked(false), [])

  useAutoLock(lock, AUTO_LOCK_MS, unlocked)

  if (!unlocked) return <Calculator onUnlock={() => setUnlocked(true)} />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/check" element={<Check />} />
        <Route path="/vault" element={<Vault />} />
        <Route path="/takedown" element={<Takedown />} />
      </Route>
    </Routes>
  )
}