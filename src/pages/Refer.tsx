import React, { useMemo, useState } from 'react'
import Shell from '../layout/Shell'
import { useAppStore } from '../State/appStore'

export default function ReferPage() {
  const members = useAppStore(s => s.membersDirectory)
  const contacts = useAppStore(s => s.contacts)

  const [qLeft, setQLeft] = useState('')
  const [qRight, setQRight] = useState('')

  // Combine members + contacts for left side
  const leftPool = useMemo(() => {
    const pvt = contacts.map(c => ({ ...c, _scope: 'contact' as const }))
    const pub = members.map(m => ({ ...m, _scope: 'member' as const }))
    const all = [...pub, ...pvt]
    const needle = qLeft.trim().toLowerCase()
    if (!needle) return all
    return all.filter(x =>
      [x.name, x.email, x.phone, (x.tags || []).join(' '), x.role]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    )
  }, [members, contacts, qLeft])

  // Only contacts on right side
  const rightContacts = useMemo(() => {
    const needle = qRight.trim().toLowerCase()
    if (!needle) return contacts
    return contacts.filter(c =>
      [c.name, c.email, c.phone, (c.tags || []).join(' '), c.role]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    )
  }, [contacts, qRight])

  const [leftSel, setLeftSel] = useState<Record<string, boolean>>({})
  const [rightSel, setRightSel] = useState<Record<string, boolean>>({})
  const [confirm, setConfirm] = useState(false)

  const leftSelected = Object.entries(leftSel).filter(([, v]) => v).map(([k]) => k)
  const rightSelected = Object.entries(rightSel).filter(([, v]) => v).map(([k]) => k)

  // Handler for confirm
  const handleConfirm = () => {
    // TODO: Save as group (like Outlook distribution list) — for now just log
    console.log('Group saved:', { members: leftSelected, contacts: rightSelected })
    setConfirm(false)
    setLeftSel({})
    setRightSel({})
  }

  return (
    <>
      <div className="p-6">
        <h1 className="text-xl font-semibold">Refer</h1>
        <p className="text-sm text-gray-600">
          Search platform members + your contacts on the left. Select your recipients on the right. Click Share to send referrals.
        </p>

        <div className="mt-4 grid gap-6 md:grid-cols-2">
          {/* Left: find people to refer */}
          <section className="rounded-2xl border bg-white p-4">
            <div className="flex items-center gap-2">
              <input
                className="w-full rounded border px-3 py-2 text-sm"
                placeholder="Search all members + your contacts (e.g. plumber)…"
                value={qLeft}
                onChange={(e) => setQLeft(e.target.value)}
              />
            </div>
            <ul className="mt-3 divide-y max-h-[60vh] overflow-y-auto">
              {leftPool.map(x => (
                <li key={(x as any).id} className="py-2 flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!leftSel[(x as any).id]}
                    onChange={(e) =>
                      setLeftSel(s => ({ ...s, [(x as any).id]: e.target.checked }))
                    }
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">
                      {x.name}{' '}
                      {x._scope === 'member' && (
                        <span className="text-xs text-gray-500">(member)</span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500">
                      {x.email} · {x.phone}
                    </div>
                    {x.tags?.length ? (
                      <div className="text-[11px] text-gray-500">
                        Tags: {(x.tags || []).join(', ')}
                      </div>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Right: choose your contacts to receive the refs */}
          <section className="rounded-2xl border bg-white p-4">
            <div className="flex items-center gap-2">
              <input
                className="w-full rounded border px-3 py-2 text-sm"
                placeholder="Search your contacts only…"
                value={qRight}
                onChange={(e) => setQRight(e.target.value)}
              />
              <button
                className="rounded bg-gray-900 text-white px-3 py-2 text-sm hover:bg-black disabled:opacity-50"
                disabled={leftSelected.length === 0 || rightSelected.length === 0}
                onClick={() => setConfirm(true)}
              >
                Share
              </button>
            </div>
            <ul className="mt-3 divide-y max-h-[60vh] overflow-y-auto">
              {rightContacts.map(x => (
                <li key={x.id} className="py-2 flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!rightSel[x.id]}
                    onChange={(e) =>
                      setRightSel(s => ({ ...s, [x.id]: e.target.checked }))
                    }
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{x.name}</div>
                    <div className="text-xs text-gray-500">{x.email} · {x.phone}</div>
                    {x.tags?.length ? (
                      <div className="text-[11px] text-gray-500">
                        Tags: {(x.tags || []).join(', ')}
                      </div>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Confirm Modal */}
      {confirm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <h3 className="font-semibold">Send Referrals?</h3>
            <p className="mt-2 text-gray-600">
              You selected members {leftSelected.slice(0, 3).join(', ')}
              {leftSelected.length > 3 && '...'} to refer to your contacts{' '}
              {rightSelected.slice(0, 3).join(', ')}
              {rightSelected.length > 3 && '...'}.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setConfirm(false)}
                className="px-4 py-2 rounded-lg border bg-white hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                className="px-4 py-2 rounded-lg bg-gray-900 text-white hover:bg-black"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
