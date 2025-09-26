// src/components/CompactContactCard.tsx
import { useMemo, useState } from 'react'

type RequestType = 'General question' | 'Book an appointment' | 'Property showing' | 'Referral request'

type Props = {
  className?: string
  schedulerUrl?: string
  requireConsent?: boolean
}

export default function CompactContactCard({ className = '', schedulerUrl, requireConsent = true }: Props) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [requestType, setRequestType] = useState<RequestType>('General question')
  const [message, setMessage] = useState('')
  const [consent, setConsent] = useState(false)
  const [website, setWebsite] = useState('') // honeypot
  const [busy, setBusy] = useState(false)
  const [ok, setOk] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const errors = useMemo(() => {
    const e: Record<string, string> = {}
    if (!name.trim()) e.name = 'Required'
    if (!email.trim()) e.email = 'Required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Invalid'
    if (requireConsent && !consent) e.consent = 'Required'
    return e
  }, [name, email, consent, requireConsent])

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault()
    setOk(null); setErr(null)
    if (website.trim()) return // bot
    if (Object.keys(errors).length) { setErr('Please fix the highlighted fields.'); return }
    try {
      setBusy(true)
      // Stub: pretend we hit your backend
      await new Promise(res => setTimeout(res, 450))

      if (requestType === 'Book an appointment' && schedulerUrl) {
        setOk('Great! Redirecting to our booking page…')
        setTimeout(() => { window.location.href = schedulerUrl! }, 600)
      } else {
        setOk('Thanks! We received your message and will be in touch shortly.')
      }

      setMessage('')
      setRequestType('General question')
      setConsent(false)
    } catch (e: any) {
      setErr(e?.message || 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={`rounded-2xl border bg-white p-4 dark:bg-gray-900 dark:border-gray-800 ${className}`}>
      <h3 className="text-base font-semibold">Get in touch</h3>

      {ok && <div className="mt-3 rounded border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">{ok}</div>}
      {err && <div className="mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{err}</div>}

      {/* honeypot */}
      <div className="hidden">
        <label htmlFor="website">Website</label>
        <input id="website" value={website} onChange={(e)=>setWebsite(e.target.value)} />
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-3 grid gap-2">
        <input
          className={`rounded-lg border px-3 py-2 dark:bg-gray-800 dark:border-gray-700 ${errors.name ? 'border-red-300' : ''}`}
          placeholder="Your name *"
          value={name}
          onChange={(e)=>setName(e.target.value)}
          aria-invalid={!!errors.name}
        />
        <input
          className={`rounded-lg border px-3 py-2 dark:bg-gray-800 dark:border-gray-700 ${errors.email ? 'border-red-300' : ''}`}
          placeholder="Email *"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
          aria-invalid={!!errors.email}
        />
        <input
          className="rounded-lg border px-3 py-2 dark:bg-gray-800 dark:border-gray-700"
          placeholder="Phone"
          value={phone}
          onChange={(e)=>setPhone(e.target.value)}
        />

        <select
          className="rounded-lg border px-3 py-2 dark:bg-gray-800 dark:border-gray-700"
          value={requestType}
          onChange={(e)=>setRequestType(e.target.value as RequestType)}
          aria-label="Request type"
        >
          <option>General question</option>
          <option>Book an appointment</option>
          <option>Property showing</option>
          <option>Referral request</option>
        </select>

        <textarea
          className="rounded-lg border px-3 py-2 dark:bg-gray-800 dark:border-gray-700"
          rows={3}
          placeholder="Message"
          value={message}
          onChange={(e)=>setMessage(e.target.value)}
        />

        {requireConsent && (
          <label className="mt-1 inline-flex items-center gap-2 text-xs text-gray-600">
            <input type="checkbox" className={`h-4 w-4 ${errors.consent ? 'border-red-300' : ''}`}
                   checked={consent} onChange={(e)=>setConsent(e.target.checked)} />
            I agree to receive email/SMS updates about my request.
          </label>
        )}

        <button
          className="mt-1 rounded-lg bg-gray-900 text-white px-4 py-2 hover:bg-black disabled:opacity-60"
          disabled={busy}
        >
          {busy ? 'Submitting…' : 'Send'}
        </button>
      </form>
    </div>
  )
}
