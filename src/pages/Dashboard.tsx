// src/pages/Dashboard.tsx
import React, { useMemo, useState } from 'react'
import Shell from '../layout/Shell'
import { useAuth } from '../auth/AuthContext'
import { Link } from 'react-router-dom'
import TaskModal from '../components/TaskModal'
import { useAppStore, type PipelineStatus } from '../State/appStore'

export default function Dashboard() {
  const { user } = useAuth()

  // Role + capabilities
  const rolePref = useAppStore((s) => s.rolePref) // 'ALL_ROLES' | 'Realtor' | 'General Contractor' | ...
  const userRoles = useAppStore((s) => s.currentUser.roles)
  const has = (r: 'Realtor' | 'General Contractor' | 'Business Owner' | 'Lender') => userRoles.includes(r)
  const canSeeRealtor = rolePref === 'Realtor' || (rolePref === 'ALL_ROLES' && has('Realtor'))

  // Store-backed data (keeps Dashboard, /tools pages in sync)
  const tasks = useAppStore((s) => s.tasks)
  const listings = useAppStore((s) => s.listings)
  const pipeline = useAppStore((s) => s.pipeline)
  const playbooks = useAppStore((s) => s.playbooks)

  const updateListing = useAppStore((s) => s.updateListing)
  const updatePipelineItem = useAppStore((s) => s.updatePipelineItem)

  // Task modal control
  const [openTaskId, setOpenTaskId] = useState<string | null>(null)
  const todaysTasks = tasks.filter((t) => t.status !== 'completed').slice(0, 6)

  // Expiring listings (realtor)
  const expiringListings = useMemo(
    () =>
      listings
        .filter((l) => l.status === 'active')
        .sort((a, b) => a.expires.localeCompare(b.expires))
        .slice(0, 6),
    [listings]
  )

  // Pipeline drill-in
  const STATUSES: PipelineStatus[] = [
    'Conversation',
    'Appointments',
    'Client',
    'Under Contract',
    'Sold',
    'Nurture',
  ]
  const [selectedStatus, setSelectedStatus] = useState<PipelineStatus | null>(null)
  const currentByStatus = useMemo(
    () => (selectedStatus ? pipeline.filter((p) => p.status === selectedStatus) : []),
    [pipeline, selectedStatus]
  )

  // Simple mock calendar (note displayed to clarify it's mocked)
  const calendarStartDate = '2026-09-17'
  const roleEvents = useMemo(() => {
    // just a tiny mock list for visual; this stays local-only
    return [
      { date: '2026-09-18', title: 'Client signing — Elm St' },
      { date: '2026-09-19', title: 'CMA consult — Maple Dr' },
      { date: '2026-09-20', title: 'RFI #14 response due' },
      { date: '2026-09-22', title: 'Inspection — Oak St' },
    ]
  }, [])
  const start = startOfWeek(new Date(`${calendarStartDate}T00:00:00`))
  const calDays = Array.from({ length: 14 }, (_, i) => addDays(start, i))
  const eventsByDay = useMemo(() => {
    const map = new Map<string, string[]>()
    roleEvents.forEach((ev) => map.set(ev.date, [...(map.get(ev.date) || []), ev.title]))
    return map
  }, [roleEvents])

  return (
    <>
      <div className="px-6 py-6">
        <div className="flex items-center justify-between gap-4">
          <div className="text-sm text-gray-500">
            Welcome, <span className="font-medium">{user?.name || 'Member'}</span>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Row 1 — Today's Tasks */}
          <Card
            title={
              <Link to="/tools/tasks" className="hover:underline">
                Today&apos;s Tasks
              </Link>
            }
          >
            {todaysTasks.length === 0 ? (
              <div className="text-sm text-gray-500">You’re all caught up.</div>
            ) : (
              <ScrollList maxHeight="180px">
                {todaysTasks.map((t) => (
                  <div key={t.id} className="flex items-center justify-between px-1 py-2">
                    <button
                      className="text-sm underline text-left"
                      onClick={() => setOpenTaskId(t.id)}
                      title="View / edit task"
                    >
                      {t.title}
                    </button>
                    <span className="text-xs text-gray-500">{t.due}</span>
                  </div>
                ))}
              </ScrollList>
            )}
            <div className="mt-2 text-xs text-gray-500">Click a task to edit. Changes sync with Tools → Tasks.</div>
          </Card>

          {/* Row 1 — Expiring Listings (Realtor only) */}
          {canSeeRealtor ? (
            <Card
              title={
                <Link to="/tools/listings" className="hover:underline">
                  Expiring Listings
                </Link>
              }
            >
              {expiringListings.length === 0 ? (
                <div className="text-sm text-gray-500">No expiring listings right now.</div>
              ) : (
                <ScrollList maxHeight="180px">
                  {expiringListings.map((l) => (
                    <div key={l.id} className="px-1 py-2 text-sm">
                      <div className="font-medium">{l.address}</div>
                      <div className="text-xs text-gray-500">{l.mls} · Expires {l.expires}</div>
                      <div className="mt-1">
                        <select
                          className="text-xs rounded border px-2 py-1"
                          defaultValue=""
                          onChange={(e) => {
                            const v = e.target.value
                            if (v === 'renew') updateListing(l.id, { status: 'active' })
                            if (v === 'notRenew') updateListing(l.id, { status: 'not_renewing' })
                          }}
                        >
                          <option value="" disabled>
                            Update…
                          </option>
                          <option value="renew">Renewed</option>
                          <option value="notRenew">Not Renewing</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </ScrollList>
              )}
              <div className="mt-2 text-xs text-gray-500">Actions sync with Tools → Listings.</div>
            </Card>
          ) : (
            <Card title="Expiring Listings">
              <div className="text-sm text-gray-500">Visible when the Realtor role is selected.</div>
            </Card>
          )}

          {/* Row 1 — Last Run Playbooks */}
          <Card
            title={
              <Link to="/tools/playbooks" className="hover:underline">
                Last Run Playbooks
              </Link>
            }
          >
            {playbooks.length === 0 ? (
              <div className="text-sm text-gray-500">No playbooks yet.</div>
            ) : (
              <ScrollList maxHeight="180px">
                {playbooks.slice(0, 8).map((p) => (
                  <div key={p.id} className="px-1 py-2 text-sm">
                    {p.title} <span className="text-xs text-gray-500">· {p.role}</span>
                  </div>
                ))}
              </ScrollList>
            )}
            <div className="mt-2 text-xs text-gray-500">Manage schedules in Tools → Playbooks.</div>
          </Card>

          {/* Row 2 — Pipeline Summary */}
          <Card
            title={
              <Link to="/tools/pipeline" className="hover:underline">
                Pipeline
              </Link>
            }
          >
            <ScrollList maxHeight="220px">
              {STATUSES.map((st) => {
                const count = pipeline.filter((p) => p.status === st).length
                return (
                  <button
                    key={st}
                    onClick={() => {
                      setSelectedStatus(st)
                    }}
                    className="w-full text-left px-1 py-2 hover:bg-gray-50 flex items-center justify-between"
                  >
                    <span className="text-sm underline">{st}</span>
                    <span className="text-xs bg-gray-900 text-white rounded px-2 py-0.5">{count}</span>
                  </button>
                )
              })}
            </ScrollList>
            <div className="mt-2 text-xs text-gray-500">Select a stage to view results.</div>
          </Card>

          {/* Row 2 — Pipeline Results (with phone + status dropdown) */}
          <Card title={selectedStatus ? `Pipeline Results — ${selectedStatus}` : 'Pipeline Results'}>
            {!selectedStatus ? (
              <div className="text-sm text-gray-500">Pick a stage from Pipeline to see contacts.</div>
            ) : currentByStatus.length === 0 ? (
              <div className="text-sm text-gray-500">No contacts in this stage.</div>
            ) : (
              <ScrollList maxHeight="200px">
                {currentByStatus.map((item) => (
                  <div key={item.id} className="px-1 py-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-medium">{item.name}</div>
                        <div className="text-xs text-gray-500">{item.phone}</div>
                      </div>
                      <select
                        className="text-xs rounded border px-2 py-1"
                        value={item.status}
                        onChange={(e) =>
                          updatePipelineItem(item.id, { status: e.target.value as PipelineStatus })
                        }
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </ScrollList>
            )}
            <div className="mt-2 text-xs text-gray-500">
              Changes here sync with Tools → Pipeline.
            </div>
          </Card>

          {/* Row 2 — Pipeline Contact details removed (was redundant). */}

          {/* Row 3 — Calendar (mock) */}
          <section className="rounded-2xl border bg-white p-4 lg:col-span-3 min-h-[420px]">
            <div className="mb-3 flex items-center justify-between flex-wrap gap-3">
              <div>
                <h3 className="font-semibold">Calendar</h3>
                <div className="text-xs text-gray-500 mt-1">
                  Note: calendar is mock data for now — will sync with an API later.
                </div>
              </div>
              <div className="text-xs text-gray-400">Starting week of {calendarStartDate}</div>
            </div>

            <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
              {calDays.map((d, i) => {
                const key = d.toISOString().slice(0, 10)
                const items = (eventsByDay.get(key) || []).slice(0, 3)
                return (
                  <div key={i} className="rounded border bg-white p-2">
                    <div className="text-xs text-gray-500">
                      {d.toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' })}
                    </div>
                    <div className="mt-1 space-y-1">
                      {items.length === 0 ? (
                        <div className="text-[11px] text-gray-400">—</div>
                      ) : (
                        items.map((t, idx) => (
                          <div key={idx} className="text-[11px] rounded px-2 py-0.5 bg-gray-900 text-white">
                            {t}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Task modal (mounted once) */}
      {openTaskId &&
        (() => {
          const t = tasks.find((x) => x.id === openTaskId)
          return t ? <TaskModal task={t} onClose={() => setOpenTaskId(null)} /> : null
        })()}
    </> 
  )
}

/* ── tiny UI primitives ───────────────────────── */
function Card(props: { title: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border bg-white p-4 ${props.className || ''}`}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold">{props.title}</h3>
      </div>
      {props.children}
    </section>
  )
}
function ScrollList({ children, maxHeight = '180px' }: { children: React.ReactNode; maxHeight?: string }) {
  return (
    <div className="space-y-2 overflow-y-auto pr-1" style={{ maxHeight }}>
      {children}
    </div>
  )
}

/* ── local helpers ────────────────────────────── */
function startOfWeek(d: Date) {
  const x = new Date(d)
  const day = x.getDay()
  x.setDate(x.getDate() - day)
  x.setHours(0, 0, 0, 0)
  return x
}
function addDays(d: Date, n: number) {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}
