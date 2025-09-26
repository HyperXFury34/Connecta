// src/public/templates/PremiumA/parts/ServicesProvided.tsx
import React from 'react'

export default function ServicesProvided() {
  const items = [
    { title: 'Buyer', blurb: 'Search, tour, and negotiate with confidence. We guide you from first look to closing.' },
    { title: 'Seller', blurb: 'Pricing strategy, prep, and marketing that showcases your home for top results.' },
    { title: 'Investor', blurb: 'Deal analysis, target ZIPs, and property types aligned to your investment goals.' },
    { title: 'Credit Rebuild', blurb: 'Practical steps to strengthen credit and prepare for future financing.' },
    { title: 'Referral Request', blurb: 'Need a lender, inspector, contractor, insurance, or title? We’ll connect you.' },
  ]

  return (
    <div className="rounded-2xl border bg-white p-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold">Services Provided</h3>
        <a href="#top" className="text-sm rounded border px-3 py-1 hover:bg-gray-50">Connect with me</a>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => (
          <div key={it.title} className="rounded-xl border p-4">
            <div className="font-medium">{it.title}</div>
            <p className="mt-1 text-sm text-gray-600">{it.blurb}</p>
            <div className="mt-3">
              <a href="#top" className="text-sm text-amber-700 hover:underline">
                Start {it.title.toLowerCase()} form →
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
