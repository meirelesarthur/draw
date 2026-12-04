import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Login from './pages/Login'
import Memorial from './pages/Memorial'
import MemorialPadrao from './pages/MemorialPadrao'
import MobileWarning from './components/MobileWarning'
import ClickSpark from './components/ClickSpark'
import { isAutenticado, LOGIN_PATH } from './auth/auth'
import type { Memorial as MemorialId } from './auth/auth'

function PrivateRoute({ memorial, children }: { memorial: MemorialId; children: React.ReactNode }) {
  return isAutenticado(memorial) ? <>{children}</> : <Navigate to={LOGIN_PATH[memorial]} replace />
}

function AppRoutes() {
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 1024)

  useEffect(() => {
    const handler = () => setIsDesktop(window.innerWidth >= 1024)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  if (!isDesktop) return <MobileWarning />

  return (
    <Routes>
      <Route path="/login-draw" element={<Login variant="padrao" />} />
      <Route path="/login-nery" element={<Login variant="personalizado" />} />
      <Route path="/memorial-padrao" element={<PrivateRoute memorial="padrao"><MemorialPadrao /></PrivateRoute>} />
      <Route path="/memorial-personalizado" element={<PrivateRoute memorial="personalizado"><Memorial /></PrivateRoute>} />
      <Route path="*" element={<Navigate to="/login-draw" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ClickSpark sparkColor="#8b5cf6" sparkCount={7} sparkRadius={24} sparkSize={7} duration={480} />
      <AppRoutes />
    </BrowserRouter>
  )
}
