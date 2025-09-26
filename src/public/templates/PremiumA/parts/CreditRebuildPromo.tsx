// src/public/templates/PremiumA/parts/CreditRebuildPromo.tsx
import React from 'react'

export function CreditRebuildPromo({ id }: { id?: string }) {
  const chips = ['collections', 'inquiries', 'judgments', 'medical debt', 'evictions', 'charge-offs', 'auto repos', 'more']

  return (
    <div id={id} className="rounded-2xl border bg-white p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Credit Rebuild Program</h3>
        <a href="#top" className="text-sm text-amber-700 hover:underline">Start a credit rebuild request →</a>
      </div>
      <p className="mt-2 text-sm text-gray-700">
        Strengthen credit with a practical plan tailored to your situation. No fluff — just steps that work.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {chips.map(c => (
          <span key={c} className="rounded-full border px-3 py-1 text-xs">{c}</span>
        ))}
      </div>
    </div>
  )
}
