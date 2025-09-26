// src/public/templates/PremiumA/parts/AboutWithPhoto.tsx
import React from 'react'
import { useAccountProfile } from '../../../../State/AccountProfile'

export default function AboutWithPhoto() {
  const { profile } = useAccountProfile()
  const {
    businessName = 'Your Business',
    bioLong = 'Tell clients more about your experience, approach, and what makes you different.',
    heroImageUrl,
    logoUrl,
  } = profile || {}

  const sideImg = heroImageUrl || '/hero-fallback.jpg'
  const small = logoUrl || '/logo.png'

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 rounded-2xl border bg-white p-6">
        <h3 className="font-semibold">About {businessName}</h3>
        <p className="mt-3 text-sm text-gray-700 whitespace-pre-line">{bioLong}</p>
      </div>

      <div className="grid gap-4">
        <div
          className="rounded-2xl border bg-gray-100 h-40 bg-cover bg-center"
          style={{ backgroundImage: `url('${sideImg}')` }}
          aria-label="About side photo"
        />
        <div className="rounded-2xl border bg-white p-4 flex items-center gap-3">
          <img src={small} alt="Small brand" className="h-10 w-10 rounded bg-white p-1 border" />
          <div>
            <div className="text-sm font-medium">{businessName}</div>
            <div className="text-xs text-gray-600">Local & trusted</div>
          </div>
        </div>
      </div>
    </div>
  )
}
