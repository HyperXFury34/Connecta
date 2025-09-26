// src/components/AuthModal.tsx
import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function AuthModal({
  mode,
  onClose,
}: {
  mode: 'login' | 'register'
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl border bg-white shadow-lg">
        <div className="flex items-center justify-between border-b px-5 py-3">
          <h3 className="font-semibold">{mode === 'login' ? 'Log In' : 'Create an account'}</h3>
          <button onClick={onClose} className="rounded px-2 py-1 text-sm hover:bg-gray-100">Close</button>
        </div>
        <div className="p-5">
          {mode === 'login' ? <LoginForm onClose={onClose} /> : <RegisterForm onClose={onClose} />}
        </div>
      </div>
    </div>
  )
}

function LoginForm({ onClose }: { onClose: () => void }) {
  const { login, quickLogin } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true); setError(null)
    try {
      await login(email, password)
      onClose()
      navigate('/dashboard') // ✅ go straight to dashboard
    } catch (err: any) {
      setError(err?.message || 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <form onSubmit={submit} className="rounded-2xl border bg-white p-4">
        <h4 className="font-semibold">Log In</h4>
        <div className="mt-3 grid gap-3">
          <input
            className="rounded border px-3 py-2"
            placeholder="Email"
            value={email} onChange={e => setEmail(e.target.value)}
          />
          <input
            type="password"
            className="rounded border px-3 py-2"
            placeholder="Password"
            value={password} onChange={e => setPassword(e.target.value)}
          />
          {error && <div className="rounded bg-red-50 text-red-700 px-3 py-2 text-sm">{error}</div>}
          <button
            className="rounded bg-gray-900 text-white px-4 py-2 hover:bg-black disabled:opacity-50"
            disabled={busy}
          >
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </div>
      </form>

      <div className="rounded-2xl border bg-white p-4">
        <h4 className="font-semibold">Quick demo login</h4>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {['u1','u2','u3','u4','u5','u6'].map(id => (
            <button
              key={id}
              className="rounded border px-3 py-2 hover:bg-gray-50 text-sm"
              type="button"
              onClick={async () => { quickLogin(id); onClose(); navigate('/dashboard') }}
              title="Uses a pre-seeded demo account"
            >
              Demo {id.toUpperCase()}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-gray-600">All demo passwords are <code>pass123</code> if you want to use the form.</p>
      </div>
    </div>
  )
}

function RegisterForm({ onClose }: { onClose: () => void }) {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'BUSINESS' | 'PREMIUM' | 'ENTERPRISE' | 'BASIC'>('BUSINESS')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true); setError(null)
    try {
      await register(name, email, password, role)
      onClose()
      navigate('/dashboard') // ✅ go straight to dashboard
    } catch (err: any) {
      setError(err?.message || 'Registration failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border bg-white p-4">
      <h4 className="font-semibold">Create an account</h4>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <input className="rounded border px-3 py-2" placeholder="Full name"
               value={name} onChange={e => setName(e.target.value)} />
        <input className="rounded border px-3 py-2" placeholder="Email"
               value={email} onChange={e => setEmail(e.target.value)} />
        <input type="password" className="rounded border px-3 py-2" placeholder="Password"
               value={password} onChange={e => setPassword(e.target.value)} />
        <select className="rounded border px-3 py-2"
                value={role} onChange={e => setRole(e.target.value as any)}>
          <option value="BUSINESS">Business</option>
          <option value="PREMIUM">Premium</option>
          <option value="ENTERPRISE">Enterprise</option>
          <option value="BASIC">Basic (view-limited)</option>
        </select>
      </div>
      {error && <div className="mt-3 rounded bg-red-50 text-red-700 px-3 py-2 text-sm">{error}</div>}
      <button
        className="mt-3 rounded bg-gray-900 text-white px-4 py-2 hover:bg-black disabled:opacity-50"
        disabled={busy}
      >
        {busy ? 'Creating…' : 'Create account'}
      </button>
    </form>
  )
}
