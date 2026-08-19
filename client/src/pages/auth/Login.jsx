import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const authenticated = await login(credentials)

      if (!authenticated) {
        setError('Invalid email or password. Click one of the quick demo buttons below.')
        return
      }

      navigate(`/${authenticated.role}/dashboard`)
    } catch (err) {
      setError('Unable to sign in right now. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  };

  const handleDemoClick = (email, password) => {
    setCredentials({ email, password })
  }

  return (
    <main className="min-h-screen bg-app-background text-app-text grid place-items-center px-4 py-8">
      <div className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-2 lg:items-center">
        {/* Left Side Banner */}
        <section className="app-card p-8 space-y-6">
          <div>
            <span className="skeuo-badge px-3 py-1 rounded-full text-xs font-extrabold text-app-primary">
              ✦ SUMS Smart Portal
            </span>
            <h1 className="mt-4 text-3xl font-extrabold text-app-text tracking-tight">
              University Management System
            </h1>
            <p className="mt-2 text-xs text-app-softText font-medium leading-relaxed">
              Experience the warm clay skeuomorphic workspace built for Students, Faculty, and University Administrators.
            </p>
          </div>

          {/* Quick Demo Selector */}
          <div className="skeuo-card-recessed p-5 space-y-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-app-primary">
              Quick Demo Accounts (1-Click Fill)
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleDemoClick('student@sums.com', 'student123')}
                className="w-full p-2.5 rounded-xl border border-app-border bg-app-surface/90 hover:bg-app-surface text-left text-xs font-bold text-app-text flex justify-between items-center transition shadow-skeuoBtn"
              >
                <span>🎓 Student Account</span>
                <span className="text-[10px] text-app-softText">student@sums.com</span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoClick('faculty@sums.com', 'faculty123')}
                className="w-full p-2.5 rounded-xl border border-app-border bg-app-surface/90 hover:bg-app-surface text-left text-xs font-bold text-app-text flex justify-between items-center transition shadow-skeuoBtn"
              >
                <span>👨‍🏫 Faculty Account</span>
                <span className="text-[10px] text-app-softText">faculty@sums.com</span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoClick('admin@sums.com', 'admin123')}
                className="w-full p-2.5 rounded-xl border border-app-border bg-app-surface/90 hover:bg-app-surface text-left text-xs font-bold text-app-text flex justify-between items-center transition shadow-skeuoBtn"
              >
                <span>🛡️ Admin Account</span>
                <span className="text-[10px] text-app-softText">admin@sums.com</span>
              </button>
            </div>
          </div>
        </section>

        {/* Login Form */}
        <form onSubmit={submit} className="app-card p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold text-app-text">Sign In</h2>
            <p className="mt-1 text-xs text-app-softText font-medium">
              Enter your credentials or click a quick demo account to get started.
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-app-danger/15 border border-app-danger/40 p-3 text-xs text-app-danger font-medium">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-app-softText mb-1">Email Address</label>
              <input
                type="email"
                className="app-input text-xs"
                value={credentials.email}
                onChange={(event) => setCredentials({ ...credentials, email: event.target.value })}
                placeholder="Enter email..."
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-app-softText mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="app-input text-xs pr-16"
                  value={credentials.password}
                  onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
                  placeholder="Enter password..."
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-app-primary hover:opacity-80"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full skeuo-btn-accent py-3 rounded-xl text-xs font-bold shadow-skeuoGlow disabled:opacity-50"
          >
            {isSubmitting ? 'Signing in...' : 'Sign In to Portal'}
          </button>

          <p className="text-center text-xs text-app-softText font-medium pt-2">
            Need an account?{' '}
            <a href="/signup" className="text-app-primary font-bold hover:underline">
              Create Account
            </a>
          </p>
        </form>
      </div>
    </main>
  );
}
