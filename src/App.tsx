import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from '@/pages/Home'
import { markHydrated } from '@/lib/hydration'

export default function App() {
  useEffect(() => {
    markHydrated()
  }, [])

  return (
    <Routes>
      <Route path="/" element={<Home />} />
    </Routes>
  )
}
