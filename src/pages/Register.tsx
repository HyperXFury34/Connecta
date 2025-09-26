// c:\dev\aqaicpdev\src\pages\Register.tsx
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Shell from '../layout/Shell'
import { useAuth, type Role } from '../auth/AuthContext'
import {
  useAccountProfile,
  type GalleryItem,
  type UserRoleOption,
  ALL_ROLE_OPTIONS
} from '../State/AccountProfile'

export default function RegisterPage() {
  const { user, register } = useAuth()
  const { updateProfile, replaceGallery, profile } = useAccountProfile()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true })
  }, [user, navigate])

  // Account basics
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('') // capture phone in basic registration
  const [role, setRole] = useState<Role>('BUSINESS')

  // NEW: business roles selection (drives dashboard modules)
  const [roles, setRoles] = useState<UserRoleOption[]>([])

  // Show profile now?
  const [completeNow, setCompleteNow] = useState<'yes'|'no'>('no')

  // Public profile fields (only used if non-basic & completeNow === 'yes')
  const [businessName, setBusinessName] = useState('')
  const [tagline, setTagline] = useState('')
  const [city, setCity] = useState('')
  const [stateUS, setStateUS] = useState('')
  const [zip, setZip] = useState('')
  const [yearsInBusiness, setYearsInBusiness] = useState<number>(0)
  const [licenseNo, setLicenseNo] = useState('')
  const [logoUrl, setLogoUrl] = useState('')
  const [heroImageUrl, setHeroImageUrl] = useState('')
  const [coverageAreas, setCoverageAreas] = useState('') // comma-separated
  const [services, setServices] = useState('')           // comma-separated
  const [slug, setSlug] = useState('')
  const [bioLong, setBioLong] = useState('')

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const split = (val: string) =>
    val.split(',').map(s => s.trim()).filter(Boolean)

  const canSubmit = useMemo(() => {
    return name && email && password && phone && role
  }, [name, email, password, phone, role])

  const toggleRegRole = (r: UserRoleOption, checked: boolean) => {
    setRoles(prev => {
      const s = new Set(prev)
      if (checked) s.add(r)
      else s.delete(r)
      return Array.from(s)
    })
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    setSaving(true); setError(null)
    try {
      // 1) Create account (logs the user in)
      await register(name, email, password, role, phone)

      // 2) Profile persistence behavior
      const nonBasic = role !== 'BASIC'
      if (nonBasic && completeNow === 'yes') {
        // Save full profile now
        updateProfile({
          businessName,
          tagline,
          email,
          phone,
          city,
          state: stateUS,
          zip,
          yearsInBusiness,
          licenseNo,
          logoUrl,
          heroImageUrl,
          coverageAreas: split(coverageAreas),
          services: split(services),
          slug: (slug || businessName || name).replace(/\s+/g, '-').toLowerCase(),
          bioLong,
          selectedTemplate: profile.selectedTemplate ?? 'business-basic',
          roles, // NEW: persist chosen roles
        })
        replaceGallery([] as GalleryItem[])
        // Go to Settings so they can tweak anything else
        navigate('/dashboard/account', { replace: true })
      } else {
        // Minimal profile now; user can fill the rest later in My Account
        updateProfile({
          email,
          phone,
          selectedTemplate: profile.selectedTemplate ?? 'business-basic',
          roles, // NEW: persist chosen roles (even if minimal)
        })
        navigate('/dashboard', { replace: true })
      }
    } catch (err: any) {
      setError(err?.message || 'Registration failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Shell>
      <div className="mx-auto max-w-5xl px-6 py-10">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="mt-1 text-sm text-gray-600">
          Start with your basics. If you choose a paid membership, you can optionally complete a public profile now.
        </p>

        <form onSubmit={submit} className="mt-6 grid gap-6">
          {/* Account basics */}
          <section className="rounded-2xl border bg-white p-5">
            <h2 className="font-semibold">Account</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <TextField label="Full name" value={name} onChange={setName} />
              <TextField label="Email" value={email} onChange={setEmail} type="email" />
              <TextField label="Phone" value={phone} onChange={setPhone} type="tel" />
              <TextField label="Password" type="password" value={password} onChange={setPassword} />
              <div>
                <label className="block text-sm font-medium">Membership</label>
                <select
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                  value={role}
                  onChange={e => setRole(e.target.value as Role)}
                >
                  <option value="BASIC">Basic (free)</option>
                  <option value="BUSINESS">Business</option>
                  <option value="PREMIUM">Premium</option>
                  <option value="ENTERPRISE">Enterprise</option>
                </select>
              </div>
            </div>

            {/* NEW: Role(s) selection */}
            <div className="mt-6 rounded-xl border p-4">
              <h3 className="font-medium">Select your Role(s)</h3>
              <p className="text-xs text-gray-600">
                We’ll use this to tailor your dashboard modules.
              </p>
              <div className="mt-2 flex flex-wrap gap-3">
                {ALL_ROLE_OPTIONS.map((r) => {
                  const checked = roles.includes(r)
                  return (
                    <label key={r} className="inline-flex items-center gap-2 rounded border px-3 py-1 text-sm">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => toggleRegRole(r, e.target.checked)}
                      />
                      {r}
                    </label>
                  )
                })}
              </div>
            </div>
          </section>

          {/* Only show this question if membership is not BASIC */}
          {role !== 'BASIC' && (
            <section className="rounded-2xl border bg-white p-5">
              <h2 className="font-semibold">Public Profile</h2>
              <p className="mt-1 text-sm text-gray-600">
                Would you like to complete your public profile now?
              </p>
              <div className="mt-3 flex gap-3">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    name="completeNow"
                    checked={completeNow === 'yes'}
                    onChange={() => setCompleteNow('yes')}
                  />
                  <span>Yes, complete now</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    name="completeNow"
                    checked={completeNow === 'no'}
                    onChange={() => setCompleteNow('no')}
                  />
                  <span>No, I’ll fill it out later</span>
                </label>
              </div>

              {/* Only render full fields if they chose Yes */}
              {completeNow === 'yes' && (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <TextField label="Business Name" value={businessName} onChange={setBusinessName} />
                  <TextField label="Tagline" value={tagline} onChange={setTagline} />
                  <TextField label="City" value={city} onChange={setCity} />
                  <TextField label="State" value={stateUS} onChange={setStateUS} />
                  <TextField label="ZIP" value={zip} onChange={setZip} />
                  <NumberField label="Years in Business" value={yearsInBusiness} onChange={setYearsInBusiness} />
                  <TextField label="License #" value={licenseNo} onChange={setLicenseNo} />
                  <TextField label="Logo URL" value={logoUrl} onChange={setLogoUrl} />
                  <TextField label="Hero Image URL" value={heroImageUrl} onChange={setHeroImageUrl} />
                  <TextField label="Coverage Areas (comma-separated)" value={coverageAreas} onChange={setCoverageAreas} />
                  <TextField label="Services (comma-separated)" value={services} onChange={setServices} />
                  <TextField label="Public Slug" value={slug} onChange={v => setSlug(v.replace(/\s+/g, '-').toLowerCase())} />
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium">About / Bio</label>
                    <textarea
                      className="mt-1 w-full rounded-lg border px-3 py-2"
                      rows={5}
                      value={bioLong}
                      onChange={(e) => setBioLong(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </section>
          )}

          {error && (
            <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700 text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={!canSubmit || saving}
              className="rounded bg-gray-900 text-white px-5 py-2 hover:bg-black disabled:opacity-50"
            >
              {saving ? 'Creating…' : 'Create account'}
            </button>
            <a href="/" className="rounded border px-5 py-2 hover:bg-gray-50">Cancel</a>
          </div>
        </form>
      </div>
    </Shell>
  )
}

function TextField(props: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
}) {
  const { label, value, onChange, type } = props
  return (
    <div>
      <label className="block text-sm font-medium">{label}</label>
      <input
        type={type || 'text'}
        className="mt-1 w-full rounded-lg border px-3 py-2"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}

function NumberField(props: {
  label: string
  value: number
  onChange: (v: number) => void
}) {
  const { label, value, onChange } = props
  return (
    <div>
      <label className="block text-sm font-medium">{label}</label>
      <input
        type="number"
        className="mt-1 w-full rounded-lg border px-3 py-2"
        value={value}
        onChange={(e) => onChange(Number(e.target.value || 0))}
      />
    </div>
  )
}
