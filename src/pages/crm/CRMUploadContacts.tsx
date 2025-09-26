// src/pages/crm/CRMUploadContacts.tsx
import { useState } from 'react'
import Shell from '../../layout/Shell'

type Contact = { id: string; name: string; email?: string; phone?: string; isMember?: boolean; lastReachedAt?: string }
const LS_CONTACTS = 'cap_crm_contacts_v1'

function loadContacts(): Contact[] { try { const raw = localStorage.getItem(LS_CONTACTS); return raw ? JSON.parse(raw) as Contact[] : [] } catch { return [] } }
function saveContacts(v: Contact[]) { try { localStorage.setItem(LS_CONTACTS, JSON.stringify(v)) } catch {} }

export default function CRMUploadContacts() {
  const [rows, setRows] = useState<string[][]>([])
  const [error, setError] = useState<string | null>(null)

  function parseCSV(text: string) {
    // very naive csv parser (no quoted fields handling)
    return text
      .split(/\r?\n/)
      .map(line => line.split(',').map(x => x.trim()))
      .filter(cols => cols.some(Boolean))
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const data = parseCSV(text)
      setRows(data)
      setError(null)
    } catch (err: any) {
      setError(err?.message || 'Failed to read file')
    }
  }

  function importRows() {
    if (rows.length === 0) return
    // Expect headers: name,email,phone
    const [headers, ...rest] = rows
    const nameIdx = headers.findIndex(h => h.toLowerCase() === 'name')
    const emailIdx = headers.findIndex(h => h.toLowerCase() === 'email')
    const phoneIdx = headers.findIndex(h => h.toLowerCase() === 'phone')

    if (nameIdx < 0) {
      setError('CSV must include a "name" column.')
      return
    }

    const prev = loadContacts()
    const toAdd: Contact[] = rest.map(cols => ({
      id: crypto.randomUUID(),
      name: cols[nameIdx] || '(no name)',
      email: emailIdx >= 0 ? cols[emailIdx] || undefined : undefined,
      phone: phoneIdx >= 0 ? cols[phoneIdx] || undefined : undefined,
    }))
    const next = [...toAdd, ...prev]
    saveContacts(next)
    alert(`Imported ${toAdd.length} contacts (demo).`)
    setRows([])
  }

  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-6 py-8">
        <h1 className="text-2xl font-bold">Upload Contacts (CSV)</h1>
        <p className="mt-1 text-sm text-gray-600">Each member’s contacts stay private to that member. CSV headers supported: <code>name,email,phone</code>.</p>

        <div className="mt-6 rounded-2xl border bg-white p-5">
          <input type="file" accept=".csv" onChange={onFile} />
          {error && <div className="mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700 text-sm">{error}</div>}

          {rows.length > 0 && (
            <>
              <div className="mt-4 font-semibold">Preview ({rows.length - 1} rows)</div>
              <div className="mt-2 overflow-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr>
                      {rows[0].map((h, i) => <th key={i} className="border-b px-2 py-1 text-left">{h || '(blank)'}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(1, 21).map((r, i) => (
                      <tr key={i} className="odd:bg-gray-50">
                        {r.map((c, j) => <td key={j} className="border-b px-2 py-1">{c}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {rows.length > 21 && <div className="text-xs text-gray-500 mt-1">Showing first 20 rows…</div>}
              </div>

              <button className="mt-4 rounded bg-gray-900 text-white px-4 py-2" onClick={importRows}>
                Import
              </button>
            </>
          )}
        </div>
      </div>
    </Shell>
  )
}
