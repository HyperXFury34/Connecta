// src/pages/crm/CRMReferrals.tsx
import { useMemo, useState } from 'react'
import Shell from '../../layout/Shell'

type Pro = { id: string; name: string; trade: string; email?: string; phone?: string }
type Referral = {
  id: string
  clientName: string
  clientEmail?: string
  notes?: string
  proIds: string[]
  createdAt: string
}

const LS_PROS = 'cap_crm_pros_v1'
const LS_REF = 'cap_crm_referrals_v1'

function load<T>(k: string, f: T): T { try { const raw = localStorage.getItem(k); return raw ? JSON.parse(raw) as T : f } catch { return f } }
function save<T>(k: string, v: T) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }

export default function CRMReferrals() {
  const [pros] = useState<Pro[]>(() =>
    load<Pro[]>(LS_PROS, [
      { id: 'p1', name: 'Pat Gomez', trade: 'Lender', email: 'pat@example.com', phone: '555-1111' },
      { id: 'p2', name: 'Kai Nguyen', trade: 'Inspector', email: 'kai@example.com', phone: '555-2222' },
      { id: 'p3', name: 'Maya Patel', trade: 'Contractor', email: 'maya@example.com', phone: '555-3333' },
    ])
  )
  const [selTrade, setSelTrade] = useState<string>('all')
  const [picked, setPicked] = useState<Record<string, boolean>>({})
  const [clientName, setClientName] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [notes, setNotes] = useState('')
  const [history, setHistory] = useState<Referral[]>(() => load<Referral[]>(LS_REF, []))

  const filtered = useMemo(() => selTrade === 'all' ? pros : pros.filter(p => p.trade === selTrade), [selTrade, pros])
  const pick = (id: string, v: boolean) => setPicked(prev => ({ ...prev, [id]: v }))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const ids = Object.entries(picked).filter(([, v]) => v).map(([id]) => id)
    if (!clientName.trim() || ids.length === 0) return
    const ref: Referral = { id: crypto.randomUUID(), clientName, clientEmail: clientEmail || undefined, notes: notes || undefined, proIds: ids, createdAt: new Date().toISOString() }
    const next = [ref, ...history]
    setHistory(next); save(LS_REF, next)
    setClientName(''); setClientEmail(''); setNotes(''); setPicked({})
    alert('Referral recorded (demo). In production, we’d email the client a “package” with selected professionals.')
  }

  const trades = ['all', ...Array.from(new Set(pros.map(p => p.trade)))]

  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-6 py-8">
        <h1 className="text-2xl font-bold">Referrals</h1>
        <p className="mt-1 text-sm text-gray-600">Search by trade, pick professionals (checkbox), and send to your client. All referrals are logged for compliance.</p>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border bg-white p-5">
            <div className="flex items-center gap-2">
              <label className="text-sm">Filter by trade:</label>
              <select className="rounded border px-2 py-1 text-sm" value={selTrade} onChange={e => setSelTrade(e.target.value)}>
                {trades.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>

            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {filtered.map(p => (
                <li key={p.id} className="rounded border p-3">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input type="checkbox" className="mt-1" checked={!!picked[p.id]} onChange={e => pick(p.id, e.target.checked)} />
                    <div>
                      <div className="font-medium">{p.name}</div>
                      <div className="text-xs text-gray-600">{p.trade}</div>
                      <div className="text-xs text-gray-600">{p.email || '—'} • {p.phone || '—'}</div>
                    </div>
                  </label>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border bg-white p-5">
            <div className="font-semibold">Send to client</div>
            <form onSubmit={submit} className="mt-3 grid gap-3">
              <div>
                <label className="block text-sm font-medium">Client name</label>
                <input className="mt-1 w-full rounded-lg border px-3 py-2" value={clientName} onChange={e => setClientName(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium">Client email (optional)</label>
                <input className="mt-1 w-full rounded-lg border px-3 py-2" value={clientEmail} onChange={e => setClientEmail(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium">Notes</label>
                <textarea className="mt-1 w-full rounded-lg border px-3 py-2" rows={4} value={notes} onChange={e => setNotes(e.target.value)} />
              </div>
              <button className="rounded bg-gray-900 text-white px-4 py-2">Send referral</button>
            </form>
          </div>
        </div>

        <div className="mt-8">
          <div className="font-semibold">Referral history</div>
          <ul className="mt-2 grid gap-2">
            {history.length === 0 && <li className="text-sm text-gray-600">No referrals yet.</li>}
            {history.map(h => (
              <li key={h.id} className="rounded border p-3 text-sm">
                <div><strong>{h.clientName}</strong> • {new Date(h.createdAt).toLocaleString()}</div>
                <div className="text-xs text-gray-600">Pros: {h.proIds.join(', ')}</div>
                {h.notes && <div className="text-xs text-gray-600 mt-1">{h.notes}</div>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Shell>
  )
}
