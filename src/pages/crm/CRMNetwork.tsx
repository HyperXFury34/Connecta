// src/pages/crm/CRMNetwork.tsx
import { useEffect, useMemo, useState } from 'react'
import Shell from '../../layout/Shell'

type Member = { id: string; name: string; trade: string; location?: string; connected?: boolean }
type Invite = { id: string; email: string; name?: string; status: 'sent' | 'accepted' | 'expired'; createdAt: string }

const LS_MEMBERS = 'cap_crm_members_v1'
const LS_INVITES = 'cap_crm_invites_v1'

function load<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback } catch { return fallback }
}
function save<T>(key: string, data: T) { try { localStorage.setItem(key, JSON.stringify(data)) } catch {} }

export default function CRMNetwork() {
  const [members, setMembers] = useState<Member[]>(() =>
    load<Member[]>(LS_MEMBERS, [
      { id: 'm1', name: 'Pat Gomez', trade: 'Lender', location: 'Houston, TX', connected: true },
      { id: 'm2', name: 'Kai Nguyen', trade: 'Inspector', location: 'Katy, TX' },
      { id: 'm3', name: 'Maya Patel', trade: 'Contractor', location: 'Spring, TX' },
    ])
  )
  const [invites, setInvites] = useState<Invite[]>(() => load<Invite[]>(LS_INVITES, []))

  useEffect(() => { save(LS_MEMBERS, members) }, [members])
  useEffect(() => { save(LS_INVITES, invites) }, [invites])

  const connected = useMemo(() => members.filter(m => m.connected), [members])
  const suggestions = useMemo(() => members.filter(m => !m.connected), [members])
  const invitesSent = invites

  function connect(id: string) {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, connected: true } : m))
  }
  function disconnect(id: string) {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, connected: false } : m))
  }

  return (
    <Shell>
      <div className="mx-auto max-w-7xl px-6 py-8">
        <h1 className="text-2xl font-bold">Network</h1>

        {/* Tabs-ish layout */}
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <Card title="Invitations received">
            <p className="text-sm text-gray-600">No new invitations.</p>
          </Card>

          <Card title="Invitations sent">
            {invitesSent.length === 0 ? (
              <p className="text-sm text-gray-600">None sent yet. Use the Invites page to send some.</p>
            ) : (
              <ul className="text-sm space-y-2">
                {invitesSent.map(i => (
                  <li key={i.id} className="rounded border p-2">
                    <div className="font-medium">{i.name || i.email}</div>
                    <div className="text-xs text-gray-600">Status: {i.status} • {new Date(i.createdAt).toLocaleString()}</div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="People you may know">
            <ul className="text-sm space-y-2">
              {suggestions.length === 0 && <li className="text-gray-600">No suggestions right now.</li>}
              {suggestions.map(m => (
                <li key={m.id} className="rounded border p-2">
                  <div className="font-medium">{m.name}</div>
                  <div className="text-xs text-gray-600">{m.trade} • {m.location || '—'}</div>
                  <div className="mt-2">
                    <button className="rounded bg-gray-900 text-white px-3 py-1 text-sm" onClick={() => connect(m.id)}>
                      Connect
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="mt-6">
          <Card title="Manage my network">
            <ul className="text-sm space-y-2">
              {connected.length === 0 && <li className="text-gray-600">No connections yet.</li>}
              {connected.map(m => (
                <li key={m.id} className="rounded border p-2 flex items-center justify-between">
                  <div>
                    <div className="font-medium">{m.name}</div>
                    <div className="text-xs text-gray-600">{m.trade} • {m.location || '—'}</div>
                  </div>
                  <button className="rounded border px-3 py-1 text-sm hover:bg-gray-50" onClick={() => disconnect(m.id)}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </Shell>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-white p-5">
      <div className="font-semibold">{title}</div>
      <div className="mt-3">{children}</div>
    </div>
  )
}
