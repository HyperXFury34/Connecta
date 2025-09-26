// src/public/templates/PremiumA/parts/TipsPreview.tsx
import React from 'react'
import { useAccountProfile } from '../../../../State/AccountProfile'

type Tip = {
  id?: string | number
  title?: string
  date?: string
  excerpt?: string
  slug?: string
  href?: string // optional external link
}

export function TipsPreview() {
  const { profile } = useAccountProfile()

  // Accept either `tipsIndex` or `tips` on the profile
  const raw: unknown =
    (profile as any)?.tipsIndex ??
    (profile as any)?.tips ??
    []

  const posts: Tip[] = Array.isArray(raw)
    ? (raw as Tip[]).slice(0, 3)
    : []

  if (posts.length === 0) {
    return (
      <div className="rounded-2xl border bg-white p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Professional Tips</h3>
          <a href="/tips" className="text-sm text-amber-700 hover:underline">View all</a>
        </div>
        <p className="mt-2 text-sm text-gray-600">
          No tips have been added yet. Add a few articles in <a href="/dashboard/account" className="underline">Settings</a> to feature them here.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border bg-white p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Angie’s Tips</h3>
        <a href="/tips" className="text-sm text-amber-700 hover:underline">View all</a>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p, i) => {
          const title = p.title || 'Untitled'
          const date = p.date || ''
          const excerpt = p.excerpt || '—'
          const key = String(p.id ?? i)

          // Prefer explicit href, then local slug
          const href = p.href || (p.slug ? `/tips/${p.slug}` : undefined)

          return (
            <article key={key} className="rounded-xl border p-4">
              <header>
                <h4 className="font-medium">{title}</h4>
                {date && <div className="mt-0.5 text-xs text-gray-500">{date}</div>}
              </header>
              <p className="mt-2 text-sm text-gray-700">{excerpt}</p>
              {href ? (
                <a href={href} className="mt-3 inline-block text-sm text-amber-700 hover:underline">
                  Read post →
                </a>
              ) : (
                <span className="mt-3 inline-block text-sm text-gray-400">No link available</span>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}

export default TipsPreview
