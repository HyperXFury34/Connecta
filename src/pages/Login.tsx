// src/pages/Login.tsx
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.')
      return
    }
    try {
      setBusy(true)
      await login(email.trim(), password)
      navigate('/dashboard', { replace: true })
    } catch (err: any) {
      setError(err?.message || 'Unable to log in. Please check your email/password and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header bar */}
      <div className="border-b bg-white">
        <div className="mx-auto max-w-7xl h-14 px-6 flex items-center">
          <a href="/" className="flex items-center gap-2">
            <img src="/logo.png" alt="ConnectAPro" className="h-10 w-10" />
            <span className="font-semibold">ConnectAPro</span>
          </a>
        </div>
      </div>

      {/* Page content */}
      <div className="mx-auto max-w-md px-6 py-10">
        <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
        <p className="mt-2 text-gray-600">Sign in to your account to keep things moving.</p>

        <form onSubmit={onSubmit} className="mt-8 grid gap-4 rounded-2xl border bg-white p-6 shadow-sm">
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="email">
              Email address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className="mt-1 w-full rounded-lg border px-3 py-2"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              className="mt-1 w-full rounded-lg border px-3 py-2"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-gray-900 px-4 py-2 text-white hover:bg-black disabled:opacity-50"
          >
            {busy ? 'Signing in…' : 'Sign in'}
          </button>

          <div className="flex items-center justify-between text-sm">
            <a href="/" className="text-gray-700 hover:underline">Back</a>
            <Link to="/register" className="text-gray-900 hover:underline">
              Need an account? <span className="font-medium">Sign up</span>
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
