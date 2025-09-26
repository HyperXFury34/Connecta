// src/public/templates/PremiumA/parts/Hero.tsx
import React from 'react'
import { useAccountProfile } from '../../../../State/AccountProfile'

export default function Hero() {
  const { profile } = useAccountProfile()

  const heroImg = profile.heroImageUrl || '/hero-fallback.jpg'
  const logo = profile.logoUrl || '/logo.png'
  const headline = profile.businessName || 'Your Business'
  const subhead = profile.tagline || 'Trusted expertise in your area.'

  return (
    <section className="relative overflow-hidden">
      {/* Background image */}
      <div
        className="h-[42vh] sm:h-[52vh] w-full bg-cover bg-center"
        style={{ backgroundImage: `url('${heroImg}')` }}
        aria-label="Hero background"
      />

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/30" />

      {/* Content */}
      <div className="absolute inset-0">
        <div className="mx-auto max-w-7xl px-6 h-full flex items-end pb-8">
          <div className="text-white">
            <div className="flex items-center gap-4 mb-4">
              <img src={logo} alt={`${headline} logo`} className="h-16 w-16 rounded bg-white/90 p-1" />
              <h1 className="text-3xl sm:text-4xl font-bold drop-shadow-md">{headline}</h1>
            </div>
            <p className="text-sm sm:text-base drop-shadow">{subhead}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href="#top"
                className="rounded bg-amber-600 px-4 py-2 text-white hover:bg-amber-700"
              >
                Connect with me
              </a>
              <a
                href="/tips"
                className="rounded border border-white/70 px-4 py-2 hover:bg-white/10"
              >
                Tips & Guides
              </a>
              <a
                href="/listings"
                className="rounded border border-white/70 px-4 py-2 hover:bg-white/10"
              >
                Featured Listings
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
