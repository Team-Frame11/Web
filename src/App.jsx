import { useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import Header from './components/Header/Header.jsx'
import Footer from './components/Footer/Footer.jsx'
import { login as loginApi, logout as logoutApi, signup as signupApi } from './api/authApi'
import { useAuth } from './auth/AuthContext'


function App() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, login, logout, isAuthLoading } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  async function handleLogin(credentials) {
    const user = await loginApi(credentials)
    login(user)
    setLogoutError('')
    navigate('/')
  }

  async function handleLogout() {
    if (loggingOut) return
    setLoggingOut(true)
    setLogoutError('')
    try {
      await logoutApi()
      logout()
      navigate('/login', { replace: true })
    } catch {
      setLogoutError('로그아웃에 실패했습니다. 다시 시도해 주세요.')
    } finally {
      setLoggingOut(false)
    }
  }

  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup'

  return (
    <div className="flex min-h-screen flex-col">
      {!isAuthPage && !isAuthLoading && <Header isLoggedIn={Boolean(user)} userName={user?.name || user?.nickname || ''} />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={
            <section className="min-h-dvh bg-[#F6F6F6] p-6 text-[#454545]">
              <div className="flex flex-wrap items-center gap-3">
                {user ? (
                  <>
                    <p className="text-lg font-medium">{user.name || user.nickname || '사용자'}님</p>
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="cursor-pointer rounded-lg bg-orange-500 px-4 py-2 text-sm text-white hover:bg-orange-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 disabled:cursor-wait disabled:opacity-50"
                    >
                      {loggingOut ? '로그아웃 중…' : '로그아웃'}
                    </button>
                  </>
                ) : null}
              </div>
              <p role="alert" className="mt-3 text-sm text-red-500">{logoutError}</p>
            </section>
          } />
          <Route path="/login" element={
            <Login
              onLogin={handleLogin}
              onSignup={() => navigate('/signup')}/>
          }/>
          <Route path="/signup" element={<Signup onSignup={signupApi} />} />
        </Routes>
      </main>
      {!isAuthPage && <Footer />}
    </div>
  )
}
export default App
