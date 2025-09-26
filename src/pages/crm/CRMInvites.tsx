// src/pages/crm/CRMInvites.tsx
import { useState } from 'react'
import Shell from '../../layout/Shell'

type Invite = { id: string; email: string; name?: string; status: 'sent' | 'accepted' | 'expired'; createdAt: string }
const LS_INVITES = 'cap_crm_invites_v1'

function loadInvites(): Invite[] {
  try { const raw = localStorage.getItem(LS_INVITES); return raw ? JSON.parse(raw) as Invite[] : [] } catch { return [] }
}
function saveInvites(data: Invite[]) { try { localStorage.setItem(LS_INVITES, JSON.stringify(data)) } catch {} }

export default function CRMInvites() {
  const [invites, setInvites] = useState<Invite[]>(() => loadInvites())
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')

  function sendInvite(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    const item: Invite = {
      id: crypto.randomUUID(),
      email: email.trim(),
      name: name.trim() || undefined,
      status: 'sent',
      createdAt: new Date().toISOString(),
    }
    const next = [item, ...invites]
    setInvites(next); saveInvites(next)
    setEmail(''); setName('')
    alert('Invite recorded (demo). In production, this would email the recipient with your signup link and auto-network on join.')
  }

  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-6 py-8">
        <h1 className="text-2xl font-bold">Invites</h1>
        <p className="mt-1 text-sm text-gray-600">
          Invite clients or professionals to join. When they register via your link, they’ll be auto-added to your network.
        </p>

        <form onSubmit={sendInvite} className="mt-6 grid gap-3 rounded-2xl border bg-white p-5">
          <div>
            <label className="block text-sm font-medium">Recipient email</label>
            <input className="mt-1 w-full rounded-lg border px-3 py-2" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium">Name (optional)</label>
            <input className="mt-1 w-full rounded-lg border px-3 py-2" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div>
            <button className="rounded bg-gray-900 text-white px-4 py-2">Send invite</button>
          </div>
        </form>

        <div className="mt-6">
          <h2 className="font-semibold">Invites sent</h2>
          <div className="mt-2 grid gap-2">
            {invites.length === 0 && <div className="text-sm text-gray-600">No invites sent yet.</div>}
            {invites.map(i => (
              <div key={i.id} className="rounded border p-3 text-sm">
                <div className="font-medium">{i.name || i.email}</div>
                <div className="text-xs text-gray-600">Status: {i.status} • {new Date(i.createdAt).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  )
}
