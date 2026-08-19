import { Bell, LogIn, LogOut } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const isLandingPage = location.pathname === '/'

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleLogin = () => {
    navigate('/login')
  }

  return (
    <header className="bg-app-surface/90 border-b border-app-border shadow-skeuoOut backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Left side */}
        <div className="flex items-center ">
          <div className="flex h-24 w-auto items-center justify-center overflow-hidden">
            <img src="/logo.png" alt="SUMS Logo" className="h-24 w-auto object-cover" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-app-text tracking-tight">
              {user ? `Welcome back, ${user.name}` : ''}
            </h1>
          </div>
        </div>

        {/* Right side */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {user && !isLandingPage && (
            <>
              <button className="skeuo-badge inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-lg font-bold text-app-text transition">
                <Bell className="h-4 w-4 text-app-primary" />
                Notifications
              </button>
            </>
          )}

          {isLandingPage && !user && (
            <button
              onClick={handleLogin}
              className="text-lg skeuo-btn-accent inline-flex items-center gap-2 rounded-full px-5 py-2 font-bold shadow-skeuoBtn"
            >
              <LogIn className=" h-6 w-4" />
              Login Portal
            </button>
          )}

          {user && !isLandingPage && (
            <button
              onClick={handleLogout}
              className="skeuo-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-1.5 text-lg font-bold shadow-skeuoBtn"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          )}
        </div>
      </div>
    </header>
  )
}