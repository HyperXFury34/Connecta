// src/components/TemplatePicker.tsx
import React from 'react'
import { useAccountProfile, type SelectedTemplate } from '../State/AccountProfile'

const OPTIONS: Array<{ id: SelectedTemplate; title: string; blurb: string }> = [
  { id: 'premium-a',  title: 'Premium A',  blurb: 'Hero + CTA strip + About w/ photo + Listings + Tips + Testimonials + Events + Clients.' },
  { id: 'premium-b',  title: 'Premium B',  blurb: 'Prompt-style layout (5 quick-CTAs) before stats & about; credit rebuild promo featured.' },
  { id: 'premium-cw', title: 'Premium CW', blurb: 'Legacy CW layout (kept for backwards-compat).' },
  { id: 'premium-dh', title: 'Premium DH', blurb: 'Legacy DH layout (kept for backwards-compat).' },
  { id: 'premium-kw', title: 'Premium KW', blurb: 'Legacy KW layout (kept for backwards-compat).' },
  { id: 'business-basic', title: 'Business Basic', blurb: 'Simple one-page profile (fallback).' },
]

export default function TemplatePicker() {
  const { profile, updateProfile } = useAccountProfile()
  const selected = (profile.selectedTemplate || 'premium-a') as SelectedTemplate

  return (
    <div className="rounded-2xl border bg-white p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Profile Page Settings</h3>
        <button
          onClick={() => updateProfile({ selectedTemplate: 'premium-a' })}
          className="text-sm rounded border px-3 py-1 hover:bg-gray-50"
          title="Reset to Premium A"
        >
          Reset to default
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {OPTIONS.map(opt => (
          <label
            key={opt.id}
            className={`cursor-pointer rounded-xl border p-4 hover:bg-gray-50 ${
              selected === opt.id ? 'ring-2 ring-amber-300 border-amber-300' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-medium">{opt.title}</div>
                <div className="text-xs text-gray-600 mt-1">{opt.blurb}</div>
              </div>
              <input
                type="radio"
                name="selectedTemplate"
                value={opt.id}
                checked={selected === opt.id}
                onChange={() => updateProfile({ selectedTemplate: opt.id })}
                className="h-4 w-4"
              />
            </div>
          </label>
        ))}
      </div>

      <div className="mt-4 flex gap-3">
        <a
          href="/p/preview"
          target="_blank"
          rel="noopener"
          className="rounded bg-gray-900 text-white px-4 py-2 text-sm hover:bg-black"
        >
          Preview public page
        </a>
        <span className="text-xs text-gray-600">
          Tip: your public URL uses your slug (<code>/{profile.slug || 'my-business'}</code>).
        </span>
      </div>
    </div>
  )
}
