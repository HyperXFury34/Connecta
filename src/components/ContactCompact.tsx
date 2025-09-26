// src/components/ContactCompact.tsx
import { useMemo, useState } from "react"

export default function ContactCompact({
  title = "Contact",
  subtitle = "Quick question, showing, or referral—send a note and we’ll reply soon.",
  className = "",
}: {
  title?: string
  subtitle?: string
  className?: string
}) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [requestType, setRequestType] = useState<
    "General question" | "Book an appointment" | "Property showing" | "Referral request"
  >("General question")
  const [message, setMessage] = useState("")
  const [consent, setConsent] = useState(false)
  const [website, setWebsite] = useState("") // honeypot
  const [busy, setBusy] = useState(false)
  const [ok, setOk] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const errors = useMemo(() => {
    const e: Record<string, string> = {}
    if (!name.trim()) e.name = "Required"
    if (!email.trim()) e.email = "Required"
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Invalid email"
    if (!requestType) e.requestType = "Required"
    if (!consent) e.consent = "Please confirm you agree to be contacted."
    return e
  }, [name, email, requestType, consent])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setOk(null); setErr(null)
    if (website.trim()) return
    if (Object.keys(errors).length) { setErr("Please fix the highlighted fields."); return }
    try {
      setBusy(true)
      await new Promise((r) => setTimeout(r, 450))
      setOk("Thanks! We received your message and will get back to you shortly.")
      setMessage("")
      setRequestType("General question")
      setConsent(false)
    } catch (e: any) {
      setErr(e?.message || "Something went wrong. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <aside className={"rounded-2xl border bg-white dark:bg-gray-900 dark:border-gray-800 p-5 " + className}>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{subtitle}</p>

      {ok && (
        <div className="mt-3 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
          {ok}
        </div>
      )}
      {err && (
        <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {err}
        </div>
      )}

      <form onSubmit={submit} noValidate className="mt-3 grid gap-3">
        <label className="hidden">
          Website
          <input value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>

        <div>
          <input
            className={"w-full rounded-lg border px-3 py-2 dark:bg-gray-800 dark:border-gray-700 " +
              (errors.name ? "border-red-400" : "")}
            placeholder="Your name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={!!errors.name}
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <input
              className={"w-full rounded-lg border px-3 py-2 dark:bg-gray-800 dark:border-gray-700 " +
                (errors.email ? "border-red-400" : "")}
              placeholder="Email *"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!errors.email}
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
          </div>
          <input
            className="w-full rounded-lg border px-3 py-2 dark:bg-gray-800 dark:border-gray-700"
            placeholder="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div>
          <select
            className={"w-full rounded-lg border px-3 py-2 dark:bg-gray-800 dark:border-gray-700 " +
              (errors.requestType ? "border-red-400" : "")}
            value={requestType}
            onChange={(e) => setRequestType(e.target.value as any)}
            aria-invalid={!!errors.requestType}
          >
            {["General question","Book an appointment","Property showing","Referral request"].map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          {errors.requestType && <p className="mt-1 text-xs text-red-600">{errors.requestType}</p>}
        </div>

        <textarea
          className="w-full rounded-lg border px-3 py-2 dark:bg-gray-800 dark:border-gray-700"
          rows={3}
          placeholder="Message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <label className="inline-flex items-start gap-2">
          <input
            type="checkbox"
            className={"mt-1 h-4 w-4 rounded border-gray-300 " + (errors.consent ? "border-red-400" : "")}
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            aria-invalid={!!errors.consent}
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">
            I agree to receive email/SMS updates about my request.
          </span>
        </label>
        {errors.consent && <p className="mt-1 text-xs text-red-600">{errors.consent}</p>}

        <button
          type="submit"
          disabled={busy}
          className="mt-1 rounded-lg bg-gray-900 px-4 py-2 text-white hover:bg-black disabled:opacity-60"
        >
          {busy ? "Submitting…" : "Send"}
        </button>
      </form>
    </aside>
  )
}
