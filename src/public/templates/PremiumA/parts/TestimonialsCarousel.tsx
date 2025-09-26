// src/public/templates/PremiumA/parts/TestimonialsCarousel.tsx
import React, { useState } from 'react'
import { useAccountProfile } from '../../../../State/AccountProfile'

type Testimonial = {
  quote?: string
  author?: string
  context?: string
}

export function TestimonialsCarousel() {
  const { profile } = useAccountProfile()
  const testimonials: Testimonial[] = Array.isArray((profile as any)?.testimonials)
    ? (profile as any).testimonials.slice(0, 6)
    : []

  const [index, setIndex] = useState(0)
  const t = testimonials[index]

  if (testimonials.length === 0) {
    return (
      <div className="rounded-2xl border bg-white p-6">
        <h3 className="font-semibold">Testimonials</h3>
        <p className="mt-2 text-sm text-gray-600">No testimonials yet.</p>
      </div>
    )
  }

  function prev() {
    setIndex(i => (i === 0 ? testimonials.length - 1 : i - 1))
  }
  function next() {
    setIndex(i => (i === testimonials.length - 1 ? 0 : i + 1))
  }

  return (
    <div className="rounded-2xl border bg-white p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Testimonials</h3>
        <div className="flex gap-2">
          <button onClick={prev} className="rounded border px-2 py-1 text-sm hover:bg-gray-50">Prev</button>
          <button onClick={next} className="rounded border px-2 py-1 text-sm hover:bg-gray-50">Next</button>
        </div>
      </div>

      <blockquote className="mt-4 text-gray-700">
        “{t.quote || 'Great experience working with this business.'}”
      </blockquote>
      <div className="mt-2 text-sm text-gray-600">
        — {t.author || 'Happy client'}{t.context ? `, ${t.context}` : ''}
      </div>
    </div>
  )
}

export default TestimonialsCarousel
