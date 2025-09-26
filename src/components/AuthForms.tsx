// src/components/AuthForms.tsx
import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'

export default function AuthForms() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="text-3xl font-extrabold">Welcome to ConnectAPro</h1>
      <p className="mt-2 text-gray-600">
        Please log in or create an account to access your dashboard and tools.
      </p>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <LoginForm />
        <QuickDemo />
      </div>

      <RegisterForm />

      <div className="mt-10 text-sm text-gray-600">
        <div className="font-medium">Demo accounts (password: <code>pass123</code>)</div>
        <ul className="list-disc pl-5 mt-1 space-y-1">
          <li>biz1@example.com (Business)</li>
          <li>biz2@example.com (Business)</li>
          <li>prem1@example.com (Premium)</li>
          <li>prem2@example.com (Premium)</li>
          <li>ent1@example.com (Enterprise)</li>
          <li>ent2@example.com (Enterprise)</li>
        </ul>
      </div>
    </div>
  )
}

/* ---------- pieces ---------- */

function LoginForm() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string| null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true); setError(null)
    try {
      await login(email, password)
      // optional: window.location.href = '/dashboard'
    } catch (err: any) {
      setError(err?.message || 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border bg-white p-4">
      <h3 className="font-semibold">Log In</h3>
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
  )
}

function QuickDemo() {
  const { quickLogin } = useAuth()
  return (
    <div className="rounded-2xl border bg-white p-4">
      <h3 className="font-semibold">Quick demo login</h3>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {['u1','u2','u3','u4','u5','u6'].map(id => (
          <button
            key={id}
            className="rounded border px-3 py-2 hover:bg-gray-50 text-sm"
            type="button"
            onClick={() => quickLogin(id)}
            title="Uses a pre-seeded demo account"
          >
            Demo {id.toUpperCase()}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-gray-600">All demo passwords are <code>pass123</code> if you want to use the form.</p>
    </div>
  )
}

function RegisterForm() {
  const { register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'BUSINESS' | 'PREMIUM' | 'ENTERPRISE' | 'BASIC'>('BUSINESS')
  const [error, setError] = useState<string| null>(null)
  const [busy, setBusy] = useState(false)
  const [ok, setOk] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true); setError(null); setOk(false)
    try {
      await register(name, email, password, role)
      setOk(true)
      // optional: window.location.href = '/dashboard'
    } catch (err: any) {
      setError(err?.message || 'Registration failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 rounded-2xl border bg-white p-4">
      <h3 className="font-semibold">Create an account</h3>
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
      {ok && <div className="mt-3 rounded bg-green-50 text-green-800 px-3 py-2 text-sm">Account created. You’re logged in!</div>}
      <button
        className="mt-3 rounded bg-gray-900 text-white px-4 py-2 hover:bg-black disabled:opacity-50"
        disabled={busy}
      >
        {busy ? 'Creating…' : 'Create account'}
      </button>
    </form>
  )
}
