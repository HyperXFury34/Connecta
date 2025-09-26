// src/public/templates/PremiumA/parts/PhotoRow.tsx
import React from 'react'
import { useAccountProfile } from '../../../../State/AccountProfile'

export default function PhotoRow() {
  const { profile } = useAccountProfile()

  // Prefer the user's gallery images if available
  const items = Array.isArray(profile?.gallery) ? profile.gallery.slice(0, 5) : []

  return (
    <div className="rounded-2xl border bg-white p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Recent moments</h3>
        {/* Optional: link to the full gallery section on the page */}
        {/* <a href="#gallery" className="text-sm text-amber-700 hover:underline">View all →</a> */}
      </div>

      <div className="mt-4 grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {items.length > 0 ? (
          items.map((g, i) => (
            <div key={i} className="aspect-[4/3] overflow-hidden rounded-lg border">
              <img
                src={g.url || g.src}
                alt={g.caption || `Gallery image ${i + 1}`}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
          ))
        ) : (
          // Fallback placeholders if no gallery yet
          Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="aspect-[4/3] rounded-lg border bg-gray-100"
              aria-hidden="true"
            />
          ))
        )}
      </div>
    </div>
  )
}
