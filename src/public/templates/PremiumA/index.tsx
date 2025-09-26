// src/public/templates/PremiumA/index.tsx
import React from 'react'
import { useAccountProfile } from '../../../State/AccountProfile'

// Parts (all local, no external deps)
import Hero from './parts/Hero'
import ConnectWithMe from './parts/ConnectWithMe'
import { Stats } from './parts/Stats'
import { FeaturedListings } from './parts/FeaturedListings'
import { TipsPreview } from './parts/TipsPreview'
import { TestimonialsCarousel } from './parts/TestimonialsCarousel'
import { EventsPreview } from './parts/EventsPreview'
import { HappyClientsGallery } from './parts/HappyClientsGallery'
import { CreditRebuildPromo } from './parts/CreditRebuildPromo'

import AboutWithPhoto from './parts/AboutWithPhoto'
import PhotoRow from './parts/PhotoRow'
import ServicesProvided from './parts/ServicesProvided'

export default function PremiumA() {
  const { profile } = useAccountProfile()
  const business = profile?.businessName || 'Your Business'

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Hero */}
      <Hero />

      {/* CTA Row — add id="top" so inner links can scroll here */}
      <section id="top" className="mx-auto max-w-7xl px-6 -mt-10 relative">
        <div className="rounded-2xl border bg-white p-4 shadow">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">How can {business} help?</h2>
              <p className="text-sm text-gray-600">Choose an option to get started.</p>
            </div>
            <ConnectWithMe />
          </div>
        </div>
      </section>

      {/* About + side photo */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <AboutWithPhoto />
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <Stats />
      </section>

      {/* Featured Listings */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <FeaturedListings />
      </section>

      {/* Tips */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <TipsPreview />
      </section>

      {/* Photo Row */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <PhotoRow />
      </section>

      {/* Services Provided */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <ServicesProvided />
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <TestimonialsCarousel />
      </section>

      {/* Events */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <EventsPreview />
      </section>

      {/* Happy clients */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <HappyClientsGallery />
      </section>

      {/* Credit rebuild promo */}
      <section className="mx-auto max-w-7xl px-6 mt-10 mb-14">
        <CreditRebuildPromo id="credit-rebuild" />
      </section>
    </div>
  )
}
