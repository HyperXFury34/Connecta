// src/components/QuickRegisterModal.tsx
import React, { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'

// ---------- Helpers: phone & email validation / normalization ----------
const normalizePhone = (raw: string): string | null => {
  // Keep digits and leading '+'
  let v = raw.trim().replace(/[^\d+]/g, '')
  // If already looks like +<country><number> and 11-15 chars, keep
  if (/^\+\d{10,15}$/.test(v)) return v
  // If 11 digits starting with 1 (US), make +1...
  const justDigits = v.replace(/\D/g, '')
  if (/^\d{11}$/.test(justDigits) && justDigits.startsWith('1')) {
    return `+${justDigits}`
  }
  // If 10 digits (US local), prefix +1
  if (/^\d{10}$/.test(justDigits)) {
    return `+1${justDigits}`
  }
  return null
}

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  '10minutemail.com',
  'tempmail.com',
  'guerrillamail.com',
  'yopmail.com',
  'trashmail.com',
  'dispostable.com',
  'getnada.com',
  'fakeinbox.com',
  'sharklasers.com',
])

const emailLooksValid = (raw: string): { ok: boolean; reason?: string } => {
  const v = raw.trim().toLowerCase()
  // Basic shape
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
    return { ok: false, reason: 'Invalid email format' }
  }
  const [local, domain] = v.split('@')
  if (!local || !domain) return { ok: false, reason: 'Invalid email' }

  // Block obvious "fake alias" patterns (you asked to reject these)
  // e.g. john+temp@, jane+test@, x+spam@
  if (/\+(temp|test|spam|fake|throwaway|junk)\b/.test(local)) {
    return { ok: false, reason: 'Alias pattern not allowed (e.g. +temp)' }
  }

  // Disposable domains quick blocklist (customize as needed)
  const dom = domain.toLowerCase()
  if (DISPOSABLE_DOMAINS.has(dom) || /(^|\.)tempmail\./.test(dom)) {
    return { ok: false, reason: 'Disposable email domains are not allowed' }
  }

  // Block obvious example/test domains
  if (/(^|\.)example\.com$/.test(dom) || /(^|\.)test\.com$/.test(dom)) {
    return { ok: false, reason: 'Test/example domains are not allowed' }
  }

  return { ok: true }
}

// ---------- Types ----------
type RoleChoice = 'BASIC' | 'PREMIUM'
type Trade =
  | 'Realtor'
  | 'General Contractor'
  | 'Roofing'
  | 'AC/HVAC'
  | 'Flooring'
  | 'Remodel'
  | 'Plumber'
  | 'Electrical'
  | 'Yard Services'
  | 'Cleaning Services'

// ---------- Component ----------
export default function QuickRegisterModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [role, setRole] = useState<RoleChoice>('BASIC')
  const [trades, setTrades] = useState<Trade[]>([])
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [ok, setOk] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    if (!open) {
      setName(''); setEmail(''); setPhone(''); setRole('BASIC'); setTrades([])
      setPassword(''); setConfirm(''); setBusy(false); setOk(null); setErr(null)
    }
  }, [open])

  const tradeList: Trade[] = useMemo(
    () => [
      'Realtor',
      'General Contractor',
      'Roofing',
      'AC/HVAC',
      'Flooring',
      'Remodel',
      'Plumber',
      'Electrical',
      'Yard Services',
      'Cleaning Services',
    ],
    []
  )

  const toggleTrade = (t: Trade) => {
    setTrades(prev => (prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]))
  }

  // Local uniqueness check (temporary) using localStorage cache
  const existsLocally = (emailL: string, phoneE164: string) => {
    try {
      const k = 'cap_quick_reg_local_v1'
      const arr = JSON.parse(localStorage.getItem(k) || '[]') as any[]
      const found = arr.find(
        it => (it?.email?.toLowerCase?.() === emailL) || (it?.phone === phoneE164)
      )
      return !!found
    } catch {
      return false
    }
  }

  const canSubmit = useMemo(() => {
    if (!name.trim()) return false
    if (!emailLooksValid(email).ok) return false
    const p = normalizePhone(phone)
    if (!p) return false
    if (!password || password.length < 8 || password !== confirm) return false
    if (role === 'PREMIUM' && trades.length === 0) return false
    return true
  }, [name, email, phone, password, confirm, role, trades])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit || busy) return
    setBusy(true); setOk(null); setErr(null)

    try {
      const emailNorm = email.trim().toLowerCase()
      const emailCheck = emailLooksValid(emailNorm)
      if (!emailCheck.ok) throw new Error(emailCheck.reason || 'Invalid email')

      const phoneNorm = normalizePhone(phone)
      if (!phoneNorm) throw new Error('Invalid phone number')

      // ---- Uniqueness checks ----
      // 1) Local quick check (for now)
      if (existsLocally(emailNorm, phoneNorm)) {
        throw new Error('That email or phone is already registered.')
      }
      // 2) Server check (ENABLE when your API is ready)
      /*
      const chk = await fetch(`/api/register/check-unique?email=${encodeURIComponent(emailNorm)}&phone=${encodeURIComponent(phoneNorm)}`)
      if (!chk.ok) {
        const txt = await chk.text()
        throw new Error(txt || 'Failed uniqueness check')
      }
      const { emailTaken, phoneTaken } = await chk.json()
      if (emailTaken || phoneTaken) {
        throw new Error(emailTaken ? 'Email is already registered.' : 'Phone is already registered.')
      }
      */

      const payload = {
        name: name.trim(),
        email: emailNorm,
        phone: phoneNorm,
        role,
        trades: role === 'PREMIUM' ? trades : [],
        // Send plain here; server must hash before storing:
        password,
        email_verified: false,
        phone_verified: false,
        source_path: window.location.pathname,
      }

      // TEMP: store locally to simulate success
      const k = 'cap_quick_reg_local_v1'
      const prev = JSON.parse(localStorage.getItem(k) || '[]')
      prev.push({ ...payload, createdAt: new Date().toISOString() })
      localStorage.setItem(k, JSON.stringify(prev))

      // REAL CALL (uncomment when ready)
      /*
      const res = await fetch('/api/register/quick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const t = await res.text()
        throw new Error(t || 'Registration failed')
      }
      */

      // VERIFICATION (scaffolded)
      // await fetch('/api/verification/email', { method: 'POST', body: JSON.stringify({ email: emailNorm }) })
      // await fetch('/api/verification/sms', { method: 'POST', body: JSON.stringify({ phone: phoneNorm }) })

      setOk('Thanks! Your account was created. Check your email/SMS for verification codes.')
      // setTimeout(onClose, 1200)
    } catch (e: any) {
      setErr(e?.message || 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-[999] grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-xl rounded-2xl border bg-white text-gray-900 shadow-lg">
        <div className="flex items-center justify-between border-b px-5 py-3">
          <h3 className="font-semibold">Create your account</h3>
          <button onClick={onClose} className="rounded px-2 py-1 text-sm hover:bg-gray-100">Close</button>
        </div>
        <form onSubmit={onSubmit} className="p-5 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" required>
              <input className="mt-1 w-full rounded-lg border px-3 py-2" value={name} onChange={e => setName(e.target.value)} required />
            </Field>
            <Field label="Email" required>
              <input type="email" className="mt-1 w-full rounded-lg border px-3 py-2" value={email} onChange={e => setEmail(e.target.value)} required />
            </Field>
            <Field label="Phone (SMS-capable)" hint="e.g., +1XXXXXXXXXX" required>
              <input className="mt-1 w-full rounded-lg border px-3 py-2" value={phone} onChange={e => setPhone(e.target.value)} required />
            </Field>
            <Field label="Password" hint="Min 8 characters" required>
              <input type="password" className="mt-1 w-full rounded-lg border px-3 py-2" value={password} onChange={e => setPassword(e.target.value)} minLength={8} required />
            </Field>
            <Field label="Confirm password" required>
              <input type="password" className="mt-1 w-full rounded-lg border px-3 py-2" value={confirm} onChange={e => setConfirm(e.target.value)} minLength={8} required />
            </Field>
          </div>

          <div>
            <div className="text-sm font-medium">I am…</div>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={() => setRole('BASIC')}
                className={`rounded-lg border px-3 py-2 text-left ${role === 'BASIC' ? 'bg-gray-900 text-white' : 'hover:bg-gray-50'}`}>
                Needing a professional
                <div className="mt-1 text-xs opacity-80">Free basic member</div>
              </button>
              <button type="button" onClick={() => setRole('PREMIUM')}
                className={`rounded-lg border px-3 py-2 text-left ${role === 'PREMIUM' ? 'bg-gray-900 text-white' : 'hover:bg-gray-50'}`}>
                A professional by trade
                <div className="mt-1 text-xs opacity-80">Premium member (for now)</div>
              </button>
            </div>
          </div>

          {role === 'PREMIUM' && (
            <div>
              <div className="text-sm font-medium">Select your trade(s)</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {tradeList.map(t => (
                  <button key={t} type="button" onClick={() => toggleTrade(t)}
                    className={`rounded-full border px-3 py-1 text-sm ${trades.includes(t) ? 'bg-gray-900 text-white' : 'hover:bg-gray-50'}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {err && <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700 text-sm">{err}</div>}
          {ok && <div className="rounded border border-green-200 bg-green-50 px-3 py-2 text-green-700 text-sm">{ok}</div>}

          <div className="flex items-center gap-3">
            <button type="submit" disabled={!canSubmit || busy} className="rounded bg-gray-900 text-white px-5 py-2 hover:bg-black disabled:opacity-50">
              {busy ? 'Submitting…' : 'Create account'}
            </button>
            <button type="button" onClick={onClose} className="rounded border px-5 py-2 hover:bg-gray-50">Cancel</button>
          </div>

          {/* ========================== VERIFICATION (scaffold) ==========================
            Enable when API is wired:
              1) On success above, call:
                 POST /api/verification/email { email }
                 POST /api/verification/sms { phone }
              2) Show inputs for codes, and call:
                 POST /api/verification/email/confirm { request_id, code }
                 POST /api/verification/sms/confirm { request_id, code }
              3) On success, set email_verified/phone_verified true server-side.
          ============================================================================= */}
        </form>
      </div>
    </div>,
    document.body
  )
}

function Field({ label, hint, required, children }:{
  label: string; hint?: string; required?: boolean; children: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {hint && <div className="mt-1 text-xs text-gray-500">{hint}</div>}
    </div>
  )
}
