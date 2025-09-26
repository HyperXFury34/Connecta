// src/State/AccountProfile.tsx
import React, { createContext, useContext, useEffect, useState } from 'react'

/** Selectable roles across the app */
export type UserRoleOption = 'Realtor' | 'General Contractor' | 'Business Owner'
export const ALL_ROLE_OPTIONS: UserRoleOption[] = [
  'Realtor',
  'General Contractor',
  'Business Owner',
]

/** Gallery item shape already used across your app */
export type GalleryItem = {
  imageUrl?: string
  caption?: string
}

export type TemplateId =
  | 'business-basic'
  | 'premium-a'
  | 'premium-b'
  | 'premium-cw'
  | 'premium-dh'
  | 'premium-kw'

type TemplateFeatures = {
  hero: boolean
  about: boolean
  services: boolean
  gallery: boolean
  testimonials: boolean
  faqs: boolean
  contactCard: boolean
}

export type AccountProfileState = {
  // Public profile basics
  businessName: string
  tagline: string
  email: string
  phone: string
  city?: string
  state?: string
  zip?: string
  yearsInBusiness?: number
  licenseNo?: string

  logoUrl?: string
  heroImageUrl?: string
  schedulerUrl?: string

  coverageAreas: string[]
  services: string[]
  slug: string
  bioLong: string

  // Template & page config
  selectedTemplate: TemplateId
  templateFeatures: TemplateFeatures
  gallery: GalleryItem[]

  // Publishing
  published: boolean

  // External site redirection controls
  useExternalSite: boolean
  externalUrl: string

  // NEW: roles chosen at registration/settings (drives dashboard)
  roles: UserRoleOption[]
}

type Ctx = {
  profile: AccountProfileState
  updateProfile: (patch: Partial<AccountProfileState>) => void
  replaceGallery: (items: GalleryItem[]) => void
  addGalleryItem: (item: GalleryItem) => void
  removeGalleryItem: (index: number) => void
  setTemplateFeature: (k: keyof TemplateFeatures, v: boolean) => void
  enableAllTemplateFeatures: () => void
  publishProfile: () => void
}

const AccountProfileCtx = createContext<Ctx | null>(null)

const STORAGE_KEY = 'cap_profile_v1'

const defaultState: AccountProfileState = {
  businessName: '',
  tagline: '',
  email: '',
  phone: '',
  city: '',
  state: '',
  zip: '',
  yearsInBusiness: 0,
  licenseNo: '',
  logoUrl: '',
  heroImageUrl: '',
  schedulerUrl: '',
  coverageAreas: [],
  services: [],
  slug: 'your-slug',
  bioLong: '',
  selectedTemplate: 'premium-a',
  templateFeatures: {
    hero: true,
    about: true,
    services: true,
    gallery: true,
    testimonials: true,
    faqs: false,
    contactCard: true,
  },
  gallery: [],
  published: false,

  // External redirect
  useExternalSite: false,
  externalUrl: '',

  // NEW defaults
  roles: [],
}

export function AccountProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<AccountProfileState>(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      try {
        // Merge any new fields so older profiles don’t break
        return { ...defaultState, ...(JSON.parse(raw) as AccountProfileState) }
      } catch {
        // fallback to defaults if parsing fails
      }
    }
    return defaultState
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
  }, [profile])

  const updateProfile = (patch: Partial<AccountProfileState>) => {
    setProfile(prev => ({ ...prev, ...patch }))
  }

  const replaceGallery = (items: GalleryItem[]) => {
    setProfile(prev => ({ ...prev, gallery: items }))
  }

  const addGalleryItem = (item: GalleryItem) => {
    setProfile(prev => ({ ...prev, gallery: [...prev.gallery, item] }))
  }

  const removeGalleryItem = (index: number) => {
    setProfile(prev => ({
      ...prev,
      gallery: prev.gallery.filter((_, i) => i !== index),
    }))
  }

  const setTemplateFeature = (k: keyof TemplateFeatures, v: boolean) => {
    setProfile(prev => ({
      ...prev,
      templateFeatures: { ...prev.templateFeatures, [k]: v },
    }))
  }

  const enableAllTemplateFeatures = () => {
    setProfile(prev => ({
      ...prev,
      templateFeatures: {
        hero: true,
        about: true,
        services: true,
        gallery: true,
        testimonials: true,
        faqs: true,
        contactCard: true,
      },
    }))
  }

  const publishProfile = () => {
    setProfile(prev => ({ ...prev, published: true }))
  }

  return (
    <AccountProfileCtx.Provider
      value={{
        profile,
        updateProfile,
        replaceGallery,
        addGalleryItem,
        removeGalleryItem,
        setTemplateFeature,
        enableAllTemplateFeatures,
        publishProfile,
      }}
    >
      {children}
    </AccountProfileCtx.Provider>
  )
}

export function useAccountProfile() {
  const ctx = useContext(AccountProfileCtx)
  if (!ctx) throw new Error('useAccountProfile must be used within AccountProfileProvider')
  return ctx
}
