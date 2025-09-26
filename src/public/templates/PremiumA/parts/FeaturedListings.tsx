// src/public/templates/PremiumA/parts/FeaturedListings.tsx
import React from 'react'
import { useAccountProfile } from '../../../../State/AccountProfile'

type Listing = {
  id?: string | number
  address?: string
  price?: number | string
  beds?: number
  baths?: number
  sqft?: number
  img?: string
  mlsLink?: string
}

function formatPrice(v: unknown) {
  if (typeof v === 'number') {
    try {
      return v.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
    } catch {
      return `$${v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`
    }
  }
  if (typeof v === 'string') return v
  return '—'
}

export function FeaturedListings() {
  const { profile } = useAccountProfile()

  // Expecting profile.listings to be an array; fall back to empty array
  const list: Listing[] = Array.isArray((profile as any)?.listings)
    ? ((profile as any).listings as Listing[]).slice(0, 6)
    : []

  if (list.length === 0) {
    return (
      <div className="rounded-2xl border bg-white p-6">
        <h3 className="font-semibold">Featured Listings</h3>
        <p className="mt-2 text-sm text-gray-600">No listings added yet.</p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border bg-white p-6">
      <h3 className="font-semibold">Featured Listings</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((item, i) => {
          const img = item.img || '/listing-fallback.jpg'
          const address = item.address || 'Address TBA'
          const price = formatPrice(item.price)
          const beds = item.beds ?? '—'
          const baths = item.baths ?? '—'
          const sqft = item.sqft ? `${item.sqft.toLocaleString()} sqft` : '—'

          const key = String(item.id ?? i)
          const hasLink = !!item.mlsLink

          const card = (
            <div key={key} className="rounded-xl border overflow-hidden bg-white">
              <div
                className="h-40 w-full bg-gray-100 bg-cover bg-center"
                style={{ backgroundImage: `url('${img}')` }}
                aria-label={`Listing image for ${address}`}
              />
              <div className="p-4">
                <div className="font-medium">{address}</div>
                <div className="mt-1 text-sm text-gray-700">{price}</div>
                <div className="mt-2 text-xs text-gray-600 flex gap-3">
                  <span>{beds} bd</span>
                  <span>{baths} ba</span>
                  <span>{sqft}</span>
                </div>
                {hasLink && (
                  <a
                    href={item.mlsLink}
                    target="_blank"
                    rel="noopener"
                    className="mt-3 inline-block text-sm text-amber-700 hover:underline"
                    title="View on external site"
                  >
                    View details →
                  </a>
                )}
              </div>
            </div>
          )

          return card
        })}
      </div>
    </div>
  )
}

export default FeaturedListings
