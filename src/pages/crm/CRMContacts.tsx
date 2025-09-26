// src/pages/crm/CRMContacts.tsx
import { useMemo, useState } from 'react'
import Shell from '../../layout/Shell'

type Contact = { id: string; name: string; email?: string; phone?: string; isMember?: boolean; lastReachedAt?: string }
const LS_CONTACTS = 'cap_crm_contacts_v1'
const LS_MSG = 'cap_crm_messages_v1'

function load<T>(k: string, f: T): T { try { const raw = localStorage.getItem(k); return raw ? JSON.parse(raw) as T : f } catch { return f } }
function save<T>(k: string, v: T) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }

export default function CRMContacts() {
  const [contacts, setContacts] = useState<Contact[]>(() =>
    load<Contact[]>(LS_CONTACTS, [
      { id: 'c1', name: 'Jordan Lewis', email: 'jordan@example.com', isMember: false },
      { id: 'c2', name: 'Avery Chen', email: 'avery@example.com', isMember: true, lastReachedAt: new Date().toISOString() },
    ])
  )
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return contacts
    return contacts.filter(c =>
      (c.name || '').toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q)
    )
  }, [contacts, query])

  function addQuick() {
    const name = prompt('Contact name?')?.trim()
    if (!name) return
    const item: Contact = { id: crypto.randomUUID(), name }
    const next = [item, ...contacts]
    setContacts(next); save(LS_CONTACTS, next)
  }

  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Contacts</h1>
          <button onClick={addQuick} className="rounded bg-gray-900 text-white px-4 py-2">Add contact</button>
        </div>
        <p className="mt-1 text-sm text-gray-600">Your private client list. Never shared.</p>

        <div className="mt-4">
          <input
            className="w-full rounded-lg border px-3 py-2"
            placeholder="Search name, email, or phone…"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>

        <div className="mt-4 grid gap-3">
          {filtered.length === 0 && <div className="text-sm text-gray-600">No contacts found.</div>}
          {filtered.map(c => (
            <div key={c.id} className="rounded-2xl border bg-white p-4 flex items-center justify-between">
              <div>
                <div className="font-semibold">{c.name}</div>
                <div className="text-xs text-gray-600">{c.email || '—'} • {c.phone || '—'}</div>
                <div className="text-xs text-gray-500">
                  {c.isMember ? 'Member' : 'Non-member'}
                  {c.lastReachedAt && ` • Last reached: ${new Date(c.lastReachedAt).toLocaleDateString()}`}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a href="/crm/invites" className="rounded border px-3 py-1 text-sm hover:bg-gray-50">Invite</a>
                <button
                  className="rounded border px-3 py-1 text-sm hover:bg-gray-50"
                  onClick={() => {
                    const subj = prompt('Subject?')?.trim() || '(no subject)'
                    const body = prompt('Message?')?.trim() || ''
                    const log = { id: crypto.randomUUID(), to: c.email || c.name, subject: subj, body, date: new Date().toISOString() }
                    const prev = load<any[]>(LS_MSG, [])
                    save(LS_MSG, [log, ...prev])
                    const updated = contacts.map(x => x.id === c.id ? { ...x, lastReachedAt: new Date().toISOString() } : x)
                    setContacts(updated); save(LS_CONTACTS, updated)
                    alert('Sent (demo) and logged message.')
                  }}
                >
                  Message
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  )
}
