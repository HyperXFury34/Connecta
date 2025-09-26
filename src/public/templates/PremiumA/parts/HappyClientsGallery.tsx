// src/public/templates/PremiumA/parts/HappyClientsGallery.tsx
import React from 'react'
import { useAccountProfile } from '../../../../State/AccountProfile'

export function HappyClientsGallery() {
  const { profile } = useAccountProfile()
  const list =
    Array.isArray(profile?.gallery) && profile.gallery.length > 0
      ? profile.gallery.slice(0, 12)
      : []

  return (
    <div className="rounded-2xl border bg-white p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Happy Clients</h3>
        {/* optional: link to a full gallery route later */}
        {/* <a href="/gallery" className="text-sm text-amber-700 hover:underline">View all →</a> */}
      </div>

      <div className="mt-4 grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
        {list.length > 0
          ? list.map((it, idx) => (
              <figure key={idx} className="overflow-hidden rounded-xl border">
                <img
                  src={it.url || it.src}
                  alt={it.caption || `Client photo ${idx + 1}`}
                  className="h-40 w-full object-cover"
                  loading="lazy"
                />
                {it.caption && (
                  <figcaption className="px-3 py-2 text-xs text-gray-600">
                    {it.caption}
                  </figcaption>
                )}
              </figure>
            ))
          : // Placeholders when no gallery yet
            Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-40 w-full rounded-xl border bg-gray-100"
                aria-hidden="true"
              />
            ))}
      </div>
    </div>
  )
}

export default HappyClientsGallery
