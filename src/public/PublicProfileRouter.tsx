// src/public/PublicProfileRouter.tsx
import { useEffect, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { useAccountProfile } from '../State/AccountProfile'

// Primary templates
import PremiumA from './templates/PremiumA'
import PremiumB from './templates/PremiumB'

// Legacy templates you asked to keep around
import TemplatePremiumCW from './TemplatePremiumCW'
import TemplatePremiumDH from './TemplatePremiumDH'
import TemplatePremiumKW from './TemplatePremiumKW'

type Key =
  | 'business-basic'
  | 'premium-a'
  | 'premium-b'
  | 'premium-cw'
  | 'premium-dh'
  | 'premium-kw'

function resolveTemplateComponent(key?: string) {
  const k = (key || '').toLowerCase() as Key
  switch (k) {
    case 'premium-b': return PremiumB
    case 'premium-cw': return TemplatePremiumCW
    case 'premium-dh': return TemplatePremiumDH
    case 'premium-kw': return TemplatePremiumKW
    case 'business-basic': return BasicBusinessTemplate
    case 'premium-a':
    default:
      return PremiumA
  }
}

export default function PublicProfileRouter() {
  const { slug } = useParams<{ slug: string }>()
  const { profile } = useAccountProfile()

  // Match current user's public page (or preview)
  const shouldShowCurrent =
    !slug || slug === 'preview' || (profile.slug && profile.slug === slug)

  // If viewing the current user's page AND they've opted to use an external site, redirect.
  useEffect(() => {
    if (
      shouldShowCurrent &&
      profile.useExternalSite &&
      isValidHttpUrl(profile.externalUrl)
    ) {
      window.location.replace(profile.externalUrl!)
    }
  }, [shouldShowCurrent, profile.useExternalSite, profile.externalUrl])

  if (!shouldShowCurrent) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="text-2xl font-semibold">Profile not found</h1>
        <p className="mt-2 text-gray-600">
          Publish your profile in My Account, then use the “View Public Page” link.
        </p>
      </div>
    )
  }

  const selectedTemplate = (profile.selectedTemplate || 'premium-a') as Key
  const Template = useMemo(
    () => resolveTemplateComponent(selectedTemplate),
    [selectedTemplate]
  )

  // Your templates typically accept { profile, flags }. We don’t have flags in context,
  // so pass an empty object to avoid prop errors while keeping compatibility.
  return <Template profile={profile} flags={{}} />
}

/* -------- Minimal fallback template -------- */
function BasicBusinessTemplate({ profile }: { profile: any }) {
  const p = profile || {}
  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex items-center gap-3">
        <img
          src={p.logoUrl || '/logo.png'}
          alt="Logo"
          className="h-12 w-12 rounded bg-white p-1 border"
        />
        <div>
          <h1 className="text-2xl font-bold">{p.businessName || 'Your Business'}</h1>
          <p className="text-gray-600">{p.tagline || 'Tagline / short intro'}</p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border bg-white p-5">
        <h2 className="font-semibold">About</h2>
        <p className="mt-2 text-sm text-gray-700">
          {p.bioLong || 'Tell clients more about your services, experience and approach.'}
        </p>
      </div>
    </div>
  )
}

/* -------- Small helper (keeps this file self-contained) -------- */
function isValidHttpUrl(str?: string): boolean {
  if (!str) return false
  try {
    const url = new URL(str)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}
 