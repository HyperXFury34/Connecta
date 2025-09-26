// src/public/templates/PremiumA/parts/ConnectWithMe.tsx
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

type LeadType = 'Buyer' | 'Seller' | 'Investor' | 'Credit Rebuild' | 'Referral Request'

/* ---------- Small portal helpers ---------- */
function usePortalPosition(anchorRef: React.RefObject<HTMLElement>, open: boolean, width = 256) {
  const [style, setStyle] = useState<React.CSSProperties>({ position: 'fixed', top: -9999, left: -9999 })
  useLayoutEffect(() => {
    function update() {
      const el = anchorRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const maxLeft = Math.max(12, window.innerWidth - 12 - width)
      setStyle({
        position: 'fixed',
        top: rect.bottom + 6,
        left: Math.min(Math.max(12, rect.left), maxLeft),
      })
    }
    if (open) {
      update()
      window.addEventListener('scroll', update, true)
      window.addEventListener('resize', update)
      return () => {
        window.removeEventListener('scroll', update, true)
        window.removeEventListener('resize', update)
      }
    }
  }, [anchorRef, open, width])
  return style
}

function DropdownPortal({
  anchorRef,
  open,
  children,
}: {
  anchorRef: React.RefObject<HTMLElement>
  open: boolean
  children: React.ReactNode
}) {
  const style = usePortalPosition(anchorRef, open, 256)
  if (!open) return null
  return createPortal(
    <div
      role="menu"
      className="z-[5000] w-64 rounded-lg border bg-white text-gray-900 shadow-xl"
      style={style}
    >
      {children}
    </div>,
    document.body
  )
}

function ModalPortal({ children }: { children: React.ReactNode }) {
  return createPortal(
    <div className="fixed inset-0 z-[6000] grid place-items-center bg-black/40 p-4">
      {children}
    </div>,
    document.body
  )
}

/* ---------- Shared utils ---------- */
function saveLead(payload: any) {
  const key = 'cap_leads_local_v1'
  const prev = JSON.parse(localStorage.getItem(key) || '[]')
  prev.push(payload)
  localStorage.setItem(key, JSON.stringify(prev))
}

function TextField({
  label, value, onChange, type = 'text', required = false, placeholder,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  required?: boolean
  placeholder?: string
}) {
  const id = React.useId()
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}{required && <span className="text-red-500">*</span>}
      </label>
      <input
        id={id}
        type={type}
        required={required}
        placeholder={placeholder}
        className="mt-1 w-full rounded-lg border px-3 py-2 bg-white text-gray-900"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}

function TextArea({
  label, value, onChange, rows = 4, placeholder,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  rows?: number
  placeholder?: string
}) {
  const id = React.useId()
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">{label}</label>
      <textarea
        id={id}
        rows={rows}
        placeholder={placeholder}
        className="mt-1 w-full rounded-lg border px-3 py-2 bg-white text-gray-900"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}

function Radio({
  label, value, checked, onChange
}: {
  label: string; value: string; checked: boolean; onChange: () => void
}) {
  const id = React.useId()
  return (
    <label htmlFor={id} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 hover:bg-gray-50 cursor-pointer">
      <input id={id} type="radio" className="h-4 w-4" value={value} checked={checked} onChange={onChange} />
      <span className="text-sm text-gray-900">{label}</span>
    </label>
  )
}

/* ---------- Main component ---------- */
export default function ConnectWithMe() {
  const [open, setOpen] = useState(false)
  const [modal, setModal] = useState<null | LeadType>(null)
  const btnRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!open) return
    function onDocClick(e: MouseEvent) {
      const t = e.target as Node
      if (btnRef.current?.contains(t)) return
      setOpen(false)
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onEsc)
    }
  }, [open])

  const choose = (t: LeadType) => {
    setOpen(false)
    setModal(t)
  }

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className="rounded bg-amber-600 px-4 py-2 text-white hover:bg-amber-700"
        onClick={() => setOpen(v => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        Connect with me ▾
      </button>

      <DropdownPortal anchorRef={btnRef} open={open}>
        {(['Buyer','Seller','Investor','Credit Rebuild','Referral Request'] as LeadType[]).map(item => (
          <button
            key={item}
            role="menuitem"
            className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50"
            onClick={() => choose(item)}
          >
            {item}
          </button>
        ))}
      </DropdownPortal>

      {modal && <LeadModal type={modal} onClose={() => setModal(null)} />}
    </>
  )
}

/* ---------- Modal host ---------- */
function LeadModal({ type, onClose }: { type: LeadType; onClose: () => void }) {
  return (
    <ModalPortal>
      <div className="w-full max-w-2xl rounded-2xl border bg-white text-gray-900 shadow-lg">
        <div className="flex items-center justify-between border-b px-5 py-3">
          <h3 className="font-semibold">{type}</h3>
          <button onClick={onClose} className="rounded px-2 py-1 text-sm hover:bg-gray-100">Close</button>
        </div>
        <div className="p-5">
          {type === 'Buyer' && <BuyerForm onDone={onClose} />}
          {type === 'Seller' && <SellerForm onDone={onClose} />}
          {type === 'Investor' && <InvestorForm onDone={onClose} />}
          {type === 'Credit Rebuild' && <CreditRebuildForm onDone={onClose} />}
          {type === 'Referral Request' && <ReferralForm onDone={onClose} />}
        </div>
      </div>
    </ModalPortal>
  )
}

/* ---------- Buyer ---------- */
function BuyerForm({ onDone }: { onDone: () => void }) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [preferredAreas, setPreferredAreas] = useState('')
  const [timeline, setTimeline] = useState<'1-3' | '4-8' | '9-11' | '12+' >('1-3')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [ok, setOk] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null); setOk(null)
    if (!fullName.trim() || !email.trim()) { setErr('Please provide your full name and email.'); return }
    try {
      setBusy(true)
      saveLead({
        leadType: 'Buyer',
        source: window.location.pathname,
        fullName, email, phone, preferredAreas, timeline, message,
        createdAt: new Date().toISOString(),
      })
      setOk('Thanks! We received your request and will follow up shortly.')
      setMessage('')
    } catch (e: any) {
      setErr(e?.message || 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Full name" value={fullName} onChange={setFullName} required />
        <TextField label="Email address" value={email} onChange={setEmail} type="email" required />
        <TextField label="Contact number" value={phone} onChange={setPhone} type="tel" />
        <TextField label="Preferred area(s) to buy" value={preferredAreas} onChange={setPreferredAreas} />
      </div>

      <fieldset>
        <legend className="block text-sm font-medium">How soon are you looking to buy?</legend>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Radio label="1–3 months" value="1-3" checked={timeline==='1-3'} onChange={() => setTimeline('1-3')} />
          <Radio label="4–8 months" value="4-8" checked={timeline==='4-8'} onChange={() => setTimeline('4-8')} />
          <Radio label="9–11 months" value="9-11" checked={timeline==='9-11'} onChange={() => setTimeline('9-11')} />
          <Radio label="1 year+" value="12+" checked={timeline==='12+'} onChange={() => setTimeline('12+')} />
        </div>
      </fieldset>

      <TextArea label="Any specific questions?" value={message} onChange={setMessage} />

      {err && <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700 text-sm">{err}</div>}
      {ok && <div className="rounded border border-green-200 bg-green-50 px-3 py-2 text-green-700 text-sm">{ok}</div>}

      <div className="flex gap-3">
        <button type="submit" className="rounded bg-gray-900 text-white px-5 py-2 hover:bg-black disabled:opacity-50" disabled={busy}>
          {busy ? 'Submitting…' : 'Submit'}
        </button>
        <button type="button" onClick={onDone} className="rounded border px-5 py-2 hover:bg-gray-50">Cancel</button>
      </div>
    </form>
  )
}

/* ---------- Seller ---------- */
function SellerForm({ onDone }: { onDone: () => void }) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [propertyAddress, setPropertyAddress] = useState('')
  const [sellingReason, setSellingReason] = useState<'upsizing'|'downsizing'|'relocation'|'investment'|'other'>('upsizing')
  const [timeline, setTimeline] = useState<'asap'|'30-60'|'60-90'|'90+'>('asap')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [ok, setOk] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null); setOk(null)
    if (!fullName.trim() || !email.trim()) { setErr('Please provide your full name and email.'); return }
    try {
      setBusy(true)
      saveLead({
        leadType: 'Seller',
        source: window.location.pathname,
        fullName, email, phone, propertyAddress, sellingReason, timeline, message,
        createdAt: new Date().toISOString(),
      })
      setOk('Thanks! We received your request and will follow up shortly.')
      setMessage('')
    } catch (e: any) {
      setErr(e?.message || 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Full name" value={fullName} onChange={setFullName} required />
        <TextField label="Email address" value={email} onChange={setEmail} type="email" required />
        <TextField label="Contact number" value={phone} onChange={setPhone} type="tel" />
        <TextField label="Property address" value={propertyAddress} onChange={setPropertyAddress} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">Selling reason</label>
          <select
            className="mt-1 w-full rounded-lg border px-3 py-2 bg-white text-gray-900"
            value={sellingReason}
            onChange={(e) => setSellingReason(e.target.value as any)}
          >
            <option value="upsizing">Upsizing</option>
            <option value="downsizing">Downsizing</option>
            <option value="relocation">Relocation</option>
            <option value="investment">Investment</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Timeline</label>
          <select
            className="mt-1 w-full rounded-lg border px-3 py-2 bg-white text-gray-900"
            value={timeline}
            onChange={(e) => setTimeline(e.target.value as any)}
          >
            <option value="asap">ASAP</option>
            <option value="30-60">30–60 days</option>
            <option value="60-90">60–90 days</option>
            <option value="90+">90+ days</option>
          </select>
        </div>
      </div>

      <TextArea label="Anything else we should know?" value={message} onChange={setMessage} />

      {err && <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700 text-sm">{err}</div>}
      {ok && <div className="rounded border border-green-200 bg-green-50 px-3 py-2 text-green-700 text-sm">{ok}</div>}

      <div className="flex gap-3">
        <button type="submit" className="rounded bg-gray-900 text-white px-5 py-2 hover:bg-black disabled:opacity-50" disabled={busy}>
          {busy ? 'Submitting…' : 'Submit'}
        </button>
        <button type="button" onClick={onDone} className="rounded border px-5 py-2 hover:bg-gray-50">Cancel</button>
      </div>
    </form>
  )
}

/* ---------- Investor ---------- */
function InvestorForm({ onDone }: { onDone: () => void }) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [priceRange, setPriceRange] = useState('')
  const [propertyType, setPropertyType] = useState<string[]>([]) // multi-select
  const [zips, setZips] = useState('') // comma-separated
  const [financing, setFinancing] = useState<'cash'|'finance'>('cash')
  const [timeline, setTimeline] = useState<'asap'|'30-60'|'60-90'|'90+'>('asap')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [ok, setOk] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const toggleType = (t: string) => {
    setPropertyType(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null); setOk(null)
    if (!fullName.trim() || !email.trim()) { setErr('Please provide your full name and email.'); return }
    try {
      setBusy(true)
      saveLead({
        leadType: 'Investor',
        source: window.location.pathname,
        fullName, email, phone, priceRange, propertyType, zips, financing, timeline, message,
        createdAt: new Date().toISOString(),
      })
      setOk('Thanks! We received your request and will follow up shortly.')
      setMessage('')
    } catch (e: any) {
      setErr(e?.message || 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const typeOptions = ['Single-family', 'Condo', 'Townhome', 'Multi-family', 'Land']

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Full name" value={fullName} onChange={setFullName} required />
        <TextField label="Email address" value={email} onChange={setEmail} type="email" required />
        <TextField label="Contact number" value={phone} onChange={setPhone} type="tel" />
        <TextField label="Price range" value={priceRange} onChange={setPriceRange} placeholder="$250k – $400k" />
      </div>

      <div>
        <div className="block text-sm font-medium text-gray-700">Property type (choose all that apply)</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {typeOptions.map(opt => (
            <button
              key={opt}
              type="button"
              onClick={() => toggleType(opt)}
              className={`rounded-full border px-3 py-1 text-sm ${propertyType.includes(opt) ? 'bg-gray-900 text-white' : 'hover:bg-gray-50'}`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      <TextField label="Target ZIPs (comma-separated)" value={zips} onChange={setZips} placeholder="77002, 77006, 77008" />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">Financing</label>
          <select
            className="mt-1 w-full rounded-lg border px-3 py-2 bg-white text-gray-900"
            value={financing}
            onChange={(e) => setFinancing(e.target.value as any)}
          >
            <option value="cash">Cash</option>
            <option value="finance">Finance</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Timeline</label>
          <select
            className="mt-1 w-full rounded-lg border px-3 py-2 bg-white text-gray-900"
            value={timeline}
            onChange={(e) => setTimeline(e.target.value as any)}
          >
            <option value="asap">ASAP</option>
            <option value="30-60">30–60 days</option>
            <option value="60-90">60–90 days</option>
            <option value="90+">90+ days</option>
          </select>
        </div>
      </div>

      <TextArea label="Notes / strategy / criteria" value={message} onChange={setMessage} />

      {err && <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700 text-sm">{err}</div>}
      {ok && <div className="rounded border border-green-200 bg-green-50 px-3 py-2 text-green-700 text-sm">{ok}</div>}

      <div className="flex gap-3">
        <button type="submit" className="rounded bg-gray-900 text-white px-5 py-2 hover:bg-black disabled:opacity-50" disabled={busy}>
          {busy ? 'Submitting…' : 'Submit'}
        </button>
        <button type="button" onClick={onDone} className="rounded border px-5 py-2 hover:bg-gray-50">Cancel</button>
      </div>
    </form>
  )
}

/* ---------- Credit Rebuild ---------- */
function CreditRebuildForm({ onDone }: { onDone: () => void }) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [keyIssue, setKeyIssue] = useState<'collections'|'inquiries'|'judgments'|'medical debt'|'evictions'|'charge-offs'|'auto repos'|'other'>('collections')
  const [targetTimeline, setTargetTimeline] = useState('3–6 months')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [ok, setOk] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null); setOk(null)
    if (!fullName.trim() || !email.trim()) { setErr('Please provide your full name and email.'); return }
    try {
      setBusy(true)
      saveLead({
        leadType: 'Credit Rebuild',
        source: window.location.pathname,
        fullName, email, phone, keyIssue, targetTimeline, message,
        createdAt: new Date().toISOString(),
      })
      setOk('Thanks! We received your request and will follow up shortly.')
      setMessage('')
    } catch (e: any) {
      setErr(e?.message || 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Full name" value={fullName} onChange={setFullName} required />
        <TextField label="Email address" value={email} onChange={setEmail} type="email" required />
        <TextField label="Contact number" value={phone} onChange={setPhone} type="tel" />
        <div>
          <label className="block text-sm font-medium text-gray-700">Key issue</label>
          <select
            className="mt-1 w-full rounded-lg border px-3 py-2 bg-white text-gray-900"
            value={keyIssue}
            onChange={(e) => setKeyIssue(e.target.value as any)}
          >
            <option value="collections">Collections</option>
            <option value="inquiries">Inquiries</option>
            <option value="judgments">Judgments</option>
            <option value="medical debt">Medical debt</option>
            <option value="evictions">Evictions</option>
            <option value="charge-offs">Charge-offs</option>
            <option value="auto repos">Auto repos</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      <TextField label="Target timeline" value={targetTimeline} onChange={setTargetTimeline} placeholder="e.g., 3–6 months" />
      <TextArea label="Anything else we should know?" value={message} onChange={setMessage} />

      {err && <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700 text-sm">{err}</div>}
      {ok && <div className="rounded border border-green-200 bg-green-50 px-3 py-2 text-green-700 text-sm">{ok}</div>}

      <div className="flex gap-3">
        <button type="submit" className="rounded bg-gray-900 text-white px-5 py-2 hover:bg-black disabled:opacity-50" disabled={busy}>
          {busy ? 'Submitting…' : 'Submit'}
        </button>
        <button type="button" onClick={onDone} className="rounded border px-5 py-2 hover:bg-gray-50">Cancel</button>
      </div>
    </form>
  )
}

/* ---------- Referral Request ---------- */
function ReferralForm({ onDone }: { onDone: () => void }) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [needType, setNeedType] = useState<'lender'|'inspector'|'contractor'|'insurance'|'title'|'other'>('lender')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [ok, setOk] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null); setOk(null)
    if (!fullName.trim() || !email.trim()) { setErr('Please provide your full name and email.'); return }
    try {
      setBusy(true)
      saveLead({
        leadType: 'Referral Request',
        source: window.location.pathname,
        fullName, email, phone, needType, message,
        createdAt: new Date().toISOString(),
      })
      setOk('Thanks! We received your request and will follow up shortly.')
      setMessage('')
    } catch (e: any) {
      setErr(e?.message || 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Full name" value={fullName} onChange={setFullName} required />
        <TextField label="Email address" value={email} onChange={setEmail} type="email" required />
        <TextField label="Contact number" value={phone} onChange={setPhone} type="tel" />
        <div>
          <label className="block text-sm font-medium text-gray-700">I need a…</label>
          <select
            className="mt-1 w-full rounded-lg border px-3 py-2 bg-white text-gray-900"
            value={needType}
            onChange={(e) => setNeedType(e.target.value as any)}
          >
            <option value="lender">Lender</option>
            <option value="inspector">Inspector</option>
            <option value="contractor">Contractor</option>
            <option value="insurance">Insurance</option>
            <option value="title">Title</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      <TextArea label="Notes" value={message} onChange={setMessage} />

      {err && <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700 text-sm">{err}</div>}
      {ok && <div className="rounded border border-green-200 bg-green-50 px-3 py-2 text-green-700 text-sm">{ok}</div>}

      <div className="flex gap-3">
        <button type="submit" className="rounded bg-gray-900 text-white px-5 py-2 hover:bg-black disabled:opacity-50" disabled={busy}>
          {busy ? 'Submitting…' : 'Submit'}
        </button>
        <button type="button" onClick={onDone} className="rounded border px-5 py-2 hover:bg-gray-50">Cancel</button>
      </div>
    </form>
  )
}
