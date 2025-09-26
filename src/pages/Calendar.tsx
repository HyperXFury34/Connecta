// src/pages/Calendar.tsx
import { useEffect, useMemo, useState } from 'react'
import Shell from '../layout/Shell'
import { api } from '../lib/api'

function startOfWeek(d: Date) { const x=new Date(d); const day=x.getDay(); x.setDate(x.getDate()-day); x.setHours(0,0,0,0); return x }
function addDays(d: Date, n: number) { const x=new Date(d); x.setDate(x.getDate()+n); return x }

export default function CalendarPage() {
  const [calendarStartDate, setCalendarStartDate] = useState<string>(new Date().toISOString().slice(0,10))
  const [calendarWeeks, setCalendarWeeks] = useState<number>(2)
  const [events, setEvents] = useState<Array<{ id:number; title:string; starts_at:string }>>([])

  // fetch events in a window
  useEffect(() => {
    const asDate = new Date(`${calendarStartDate}T00:00:00`)
    const start = startOfWeek(asDate)
    const end = addDays(start, Math.min(Math.max(calendarWeeks,1),4)*7)
    api.calendar.list(start.toISOString(), end.toISOString()).then(setEvents).catch(console.error)
  }, [calendarStartDate, calendarWeeks])

  const days = useMemo(() => {
    const asDate = new Date(`${calendarStartDate}T00:00:00`)
    const start = startOfWeek(asDate)
    const totalDays = Math.min(Math.max(calendarWeeks,1),4)*7
    const arr: Date[] = []; for (let i=0;i<totalDays;i++) arr.push(addDays(start,i)); return arr
  }, [calendarStartDate, calendarWeeks])

  const byDay = useMemo(() => {
    const m = new Map<string, Array<{id:number; title:string}>>()
    events.forEach(e => {
      const k = new Date(e.starts_at).toISOString().slice(0,10)
      m.set(k, [...(m.get(k)||[]), { id: e.id, title: e.title }])
    })
    return m
  }, [events])

  return (
    <Shell>
      <div className="px-6 py-6">
        <section className="rounded-2xl border bg-white p-4">
          <div className="mb-3 flex items-center justify-between flex-wrap gap-3">
            <h3 className="font-semibold">Calendar</h3>
            <div className="flex items-center gap-3">
              <label className="text-sm text-gray-600">Start day</label>
              <input
                type="date"
                value={calendarStartDate}
                onChange={(e) => setCalendarStartDate(e.target.value)}
                className="rounded-lg border px-2 py-1 text-sm"
              />
              <label className="text-sm text-gray-600">Weeks</label>
              <select
                value={calendarWeeks}
                onChange={(e) => setCalendarWeeks(Math.min(4, Math.max(1, Number(e.target.value) || 1)))}
                className="rounded-lg border px-2 py-1 text-sm"
              >
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={3}>3</option>
                <option value={4}>4</option>
              </select>
            </div>
          </div>

          <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
            {days.map((d,i) => {
              const key = d.toISOString().slice(0,10)
              const items = byDay.get(key) || []
              return (
                <div key={i} className="rounded border bg-white p-2">
                  <div className="text-xs text-gray-500">
                    {d.toLocaleDateString(undefined, { month:'numeric', day:'numeric' })}
                  </div>
                  <div className="mt-1 space-y-1">
                    {items.length === 0 ? (
                      <div className="text-[11px] text-gray-400">—</div>
                    ) : items.map(it => (
                      <div key={it.id} className="text-[11px] rounded px-2 py-0.5 bg-gray-900 text-white">
                        {it.title}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </Shell>
  )
}
