// src/public/templates/PremiumA/parts/EventsPreview.tsx
import React from 'react'
import { useAccountProfile } from '../../../../State/AccountProfile'

type EventItem = {
  title?: string
  date?: string // ISO or simple "YYYY-MM-DD"
  time?: string // optional
  location?: string
  blurb?: string
  rsvpLink?: string
}

function fmtDate(d?: string) {
  if (!d) return ''
  const dt = new Date(d)
  return isNaN(dt.getTime()) ? d : dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export function EventsPreview() {
  const { profile } = useAccountProfile()

  // Expecting `profile.events?: EventItem[]` (you can add/manage these in My Account later)
  const list: EventItem[] = Array.isArray((profile as any)?.events)
    ? (profile as any).events.slice(0, 3)
    : []

  return (
    <div className="rounded-2xl border bg-white p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Upcoming Events</h3>
        {/* (optional) link to a full events page in the future */}
        {/* <a href="/events" className="text-sm text-amber-700 hover:underline">View all →</a> */}
      </div>

      {list.length === 0 ? (
        <div className="mt-4 text-sm text-gray-600">
          No upcoming events yet. Check back soon.
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((e, i) => (
            <article key={i} className="rounded-xl border p-4">
              <div className="text-xs text-gray-500">{fmtDate(e.date)}{e.time ? ` • ${e.time}` : ''}</div>
              <h4 className="mt-1 font-medium">{e.title || 'Event'}</h4>
              {e.location && <div className="mt-0.5 text-sm text-gray-600">{e.location}</div>}
              {e.blurb && <p className="mt-2 text-sm text-gray-700">{e.blurb}</p>}
              {e.rsvpLink && (
                <a
                  href={e.rsvpLink}
                  target="_blank"
                  rel="noopener"
                  className="mt-3 inline-block text-sm text-amber-700 hover:underline"
                >
                  RSVP →
                </a>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default EventsPreview
