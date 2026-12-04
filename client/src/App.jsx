import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Check from './pages/Check'
import Vault from './pages/Vault'
import Takedown from './pages/Takedown'

export default function App() {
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