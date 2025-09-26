// src/public/templates/PremiumB/index.tsx
import React, { useRef } from 'react'
import { useAccountProfile } from '../../../State/AccountProfile'

// Reuse your existing parts from PremiumA (no duplicate logic)
import Hero from '../PremiumA/parts/Hero'
import ConnectWithMe from '../PremiumA/parts/ConnectWithMe'
import AboutWithPhoto from '../PremiumA/parts/AboutWithPhoto'
import PhotoRow from '../PremiumA/parts/PhotoRow'
import ServicesProvided from '../PremiumA/parts/ServicesProvided'
import { Stats } from '../PremiumA/parts/Stats'
import { FeaturedListings } from '../PremiumA/parts/FeaturedListings'
import { TipsPreview } from '../PremiumA/parts/TipsPreview'
import { TestimonialsCarousel } from '../PremiumA/parts/TestimonialsCarousel'
import { EventsPreview } from '../PremiumA/parts/EventsPreview'
import { HappyClientsGallery } from '../PremiumA/parts/HappyClientsGallery'
import { CreditRebuildPromo } from '../PremiumA/parts/CreditRebuildPromo'

/**
 * PremiumB — closer to the prompt's UX:
 * 1) Hero with headline/subhead + 5 CTAs that open your ConnectWithMe menu.
 * 2) Credibility stats
 * 3) About (image + copy)
 * 4) Credit Rebuild promo
 * 5) Featured listings
 * 6) Tips (blog)
 * 7) Testimonials
 * 8) Events
 * 9) Happy clients gallery
 *
 * Notes:
 * - We still reuse your existing parts and state via useAccountProfile().
 * - To avoid changing ConnectWithMe’s API, the CTA buttons simply click its trigger programmatically.
 */

export default function PremiumB() {
  const { profile } = useAccountProfile()
  const business = profile?.businessName || 'Your Business'

  // Let the 5 CTA buttons trigger the dropdown in ConnectWithMe without changing that component
  const connectBtnRef = useRef<HTMLButtonElement | null>(null)
  const openConnectMenu = () => {
    // Find the internal button by walking from the wrapper ref (set below)
    const host = connectBtnRef.current?.closest('[data-connect-host]') || document
    const trigger = host.querySelector('button[data-connect-trigger]') as HTMLButtonElement | null
    trigger?.click()
  }

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* HERO */}
      <Hero />

      {/* CTA strip under hero: 5 quick actions like the reference site */}
      <section className="mx-auto max-w-7xl px-6 -mt-10 relative">
        <div className="rounded-2xl border bg-white p-4 shadow">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Hello, I’m {business}</h2>
              <p className="text-sm text-gray-600">How can I help you today?</p>
            </div>

            {/* 5 CTAs → open ConnectWithMe */}
            <div className="flex flex-wrap gap-2">
              {['Buyer', 'Seller', 'Investor', 'Credit Rebuild', 'Referral Request'].map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={openConnectMenu}
                  className="rounded-full border px-3 py-1.5 text-sm hover:bg-gray-50"
                  title={`Start ${label.toLowerCase()} form`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Hidden host for your existing dropdown/modal */}
            <div data-connect-host className="shrink-0">
              {/* Mark the internal trigger so our CTAs can click it */}
              <span className="sr-only" aria-hidden ref={connectBtnRef} />
              <div className="inline-block">
                {/* Small tweak: we add a data attribute to the trigger via a prop wrapper */}
                <ConnectTriggerWrapper>
                  <ConnectWithMe />
                </ConnectTriggerWrapper>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2) Credibility stats */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <Stats />
      </section>

      {/* 3) About preview with image */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <AboutWithPhoto />
      </section>

      {/* 4) Credit rebuild promo */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <CreditRebuildPromo id="credit-rebuild" />
      </section>

      {/* 5) Featured listings */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <FeaturedListings />
      </section>

      {/* 6) Tips / blog preview */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <TipsPreview />
      </section>

      {/* Optional photo row (keeps some visual variety) */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <PhotoRow />
      </section>

      {/* Service chips that mirror the connect menu */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <ServicesProvided />
      </section>

      {/* 7) Testimonials */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <TestimonialsCarousel />
      </section>

      {/* 8) Events */}
      <section className="mx-auto max-w-7xl px-6 mt-10">
        <EventsPreview />
      </section>

      {/* 9) Happy clients gallery */}
      <section className="mx-auto max-w-7xl px-6 mt-10 mb-14">
        <HappyClientsGallery />
      </section>
    </div>
  )
}

/**
 * Tiny wrapper that tags the ConnectWithMe trigger button without changing the component’s code.
 * It searches for the first button with the text "Connect with me" and adds data-connect-trigger.
 */
function ConnectTriggerWrapper({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    const root = ref.current
    if (!root) return
    const btn = Array.from(root.querySelectorAll('button')).find(b =>
      b.textContent?.toLowerCase().includes('connect with me')
    )
    if (btn) btn.setAttribute('data-connect-trigger', 'true')
  }, [])

  return <div ref={ref}>{children}</div>
}
