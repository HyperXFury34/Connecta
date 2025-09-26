// src/public/templates/PremiumA/parts/Stats.tsx
import React from 'react'
import { useAccountProfile } from '../../../../State/AccountProfile'

type Stat = {
  label: string
  value: string | number
  id?: string | number
}

export function Stats() {
  const { profile } = useAccountProfile()

  // Accept either `stats` array from profile, or empty fallback
  const raw: unknown = (profile as any)?.stats ?? []
  const s: Stat[] = Array.isArray(raw)
    ? (raw as Stat[])
    : []

  if (s.length === 0) {
    return (
      <div className="rounded-2xl border bg-white p-6">
        <h3 className="font-semibold">Business Stats</h3>
        <p className="mt-2 text-sm text-gray-600">
          No stats available yet. Add some in <a href="/dashboard/account" className="underline">Settings</a>.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border bg-white p-6">
      <h3 className="font-semibold">Business Stats</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {s.map((st, i) => (
          <div key={st.id ?? i} className="text-center rounded-xl border p-4">
            <div className="text-2xl font-bold">{st.value}</div>
            <div className="mt-1 text-sm text-gray-600">{st.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Stats
