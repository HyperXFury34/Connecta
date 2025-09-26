// src/pages/MyAccount.tsx
import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { can, type Role } from '../auth/roles'
import { useFeatureFlags } from '../State/FeatureFlags'
import { useAccountProfile, type GalleryItem } from '../State/AccountProfile'
import TemplatePicker from '../components/TemplatePicker'
import { QRCodeSVG } from 'qrcode.react'

const MAX_ROWS = 10

export default function MyAccountPage() {
  const { user } = useAuth()
  const role = user?.role as Role | undefined
  const isPro = !!user && can(user.role, 'hasProProfile')

  if (!isPro) {
    return (
      <div className="p-8">
        <h1 className="text-xl font-semibold text-red-600">No access</h1>
        <p className="mt-2 text-gray-600">
          Only Business, Premium, and Enterprise members may edit account settings.
        </p>
        <a href="/" className="mt-4 inline-block rounded bg-gray-900 px-4 py-2 text-white">
          Go Home
        </a>
      </div>
    )
  }

  const { flags, setFlag, resetToRoleDefaults } = useFeatureFlags()
  const {
    profile, updateProfile, replaceGallery, addGalleryItem, removeGalleryItem,
    setTemplateFeature, enableAllTemplateFeatures, publishProfile
  } = useAccountProfile()
  const [saved, setSaved] = useState(false)

  const onSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 1200)
  }

  const onPublish = () => {
    publishProfile()
    setSaved(true)
    setTimeout(() => setSaved(false), 1200)
    alert('Published! Your public page will load from the latest saved profile.')
  }

  const join = (arr: string[]) => arr.join(', ')
  const split = (val: string) => val.split(',').map(s => s.trim()).filter(Boolean)

  const publicSlug = profile.slug || 'your-slug'
  const internalPublicUrl = `/p/${publicSlug}`
  const previewHref = (profile.useExternalSite && isValidHttpUrl(profile.externalUrl))
    ? profile.externalUrl
    : internalPublicUrl

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Landing Page settings</h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage your public profile, landing template, and dashboard features.
          </p>
        </div>

        {/* Preview opens external URL when selected */}
        <div className="flex items-center gap-2">
          <a
            href={previewHref}
            target="_blank" rel="noopener"
            className="inline-flex items-center gap-2 rounded border px-4 py-2 hover:bg-gray-50"
            title={profile.useExternalSite ? 'Opens your external website' : 'Opens your public profile'}
          >
            View Public Page
          </a>
          <button
            type="button"
            onClick={onPublish}
            className="rounded bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700"
            title="Save a published snapshot used by the public URL"
          >
            Publish
          </button>
        </div>
      </div>

      {/* --- A) External redirect control (top) --- */}
      <section className="mt-6 rounded-2xl border bg-white p-5">
        <h2 className="font-semibold">Use Existing Website</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-[auto_1fr]">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={profile.useExternalSite}
              onChange={e => updateProfile({ useExternalSite: e.target.checked })}
            />
            <span className="text-sm">Redirect visitors to my own website</span>
          </label>
            <input
              type="url"
              placeholder="https://yourdomain.com"
              value={profile.externalUrl}
              onChange={e => updateProfile({ externalUrl: e.target.value })}
              className="rounded-lg border px-3 py-2"
            />
        </div>
        <p className="mt-2 text-xs text-gray-600">
          When enabled, your public profile <code>{internalPublicUrl}</code> will immediately redirect to this URL.
        </p>
      </section>

      {/* --- B) Public Identity (ALWAYS editable; stays HIGH on page) --- */}
      <section className="mt-6 rounded-2xl border bg-white p-5">
        <h2 className="font-semibold">Public Identity</h2>
        <p className="mt-1 text-sm text-gray-600">These basics are always editable.</p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField label="Business Name" value={profile.businessName}
            onChange={v => updateProfile({ businessName: v })} />
          <TextField label="License #" value={profile.licenseNo ?? ''} onChange={v => updateProfile({ licenseNo: v })} />
          <TextField label="City" value={profile.city ?? ''} onChange={v => updateProfile({ city: v })} />
          <TextField label="State" value={profile.state ?? ''} onChange={v => updateProfile({ state: v })} />
          <TextField label="ZIP" value={profile.zip ?? ''} onChange={v => updateProfile({ zip: v })} />
          <TextField label="Public Slug" value={profile.slug}
            onChange={v => updateProfile({ slug: v.replace(/\s+/g, '-').toLowerCase() })} />
          <TextField label="Email" value={profile.email}
            onChange={v => updateProfile({ email: v })} />
          <TextField label="Phone" value={profile.phone}
            onChange={v => updateProfile({ phone: v })} />
        </div>

        {/* --- Roles (drives dashboard & menus) --- */}
        <div className="mt-6 rounded-xl border p-4">
          <h3 className="font-medium">Role(s)</h3>
          <p className="text-xs text-gray-600">Select all that apply. This controls what you see on the dashboard and in the left menu.</p>
          <div className="mt-2 flex flex-wrap gap-3">
            {['Realtor','General Contractor','Business Owner','Lender','Real Estate Investor'].map((r) => {
              const checked = profile.roles?.includes(r as any)
              return (
                <label key={r} className="inline-flex items-center gap-2 rounded border px-3 py-1 text-sm">
                  <input
                    type="checkbox"
                    checked={!!checked}
                    onChange={(e) => {
                      const next = new Set(profile.roles || [])
                      if (e.target.checked) next.add(r as any)
                      else next.delete(r as any)
                      updateProfile({ roles: Array.from(next) })
                    }}
                  />
                  {r}
                </label>
              )
            })}
          </div>
        </div>
      </section>

      {/* --- C) Landing page content — disabled while external redirect is on --- */}
      <section className={`mt-6 rounded-2xl border bg-white p-5 ${profile.useExternalSite ? 'pointer-events-none opacity-50 select-none' : ''}`}>
        <h2 className="font-semibold">Landing Page Content & Appearance</h2>
        <p className="mt-1 text-sm text-gray-600">These are disabled while “Use Existing Website” is on.</p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField label="Tagline" value={profile.tagline}
            onChange={v => updateProfile({ tagline: v })} />
          <NumberField label="Years In Business" value={profile.yearsInBusiness ?? 0}
            onChange={v => updateProfile({ yearsInBusiness: v })} />
          <TextField label="Logo URL" value={profile.logoUrl ?? ''} onChange={v => updateProfile({ logoUrl: v })} />
          <TextField label="Hero Image URL" value={profile.heroImageUrl ?? ''} onChange={v => updateProfile({ heroImageUrl: v })} />
          <TextField label="Scheduler URL (optional)" value={profile.schedulerUrl ?? ''} onChange={v => updateProfile({ schedulerUrl: v })} />
          <TextField label="Coverage Areas (comma-separated)" value={join(profile.coverageAreas)}
            onChange={v => updateProfile({ coverageAreas: split(v) })} />
          <TextField label="Services (comma-separated)" value={join(profile.services)}
            onChange={v => updateProfile({ services: split(v) })} />
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium">About / Bio</label>
          <textarea
            className="mt-1 w-full rounded-lg border px-3 py-2"
            rows={5}
            value={profile.bioLong}
            onChange={(e) => updateProfile({ bioLong: e.target.value })}
          />
        </div>

        {/* Keep TemplatePicker */}
        <section className="mt-6">
          <TemplatePicker />
        </section>

        {/* Gallery uploader */}
        <div className="mt-6">
          <h3 className="font-medium">Portfolio / Gallery</h3>
          <GalleryUploader
            items={profile.gallery}
            onChange={replaceGallery}
            onAdd={addGalleryItem}
            onRemove={removeGalleryItem}
          />
          <p className="mt-2 text-xs text-gray-600">
            Accepted formats: JPG, JPEG, PNG. Starts with 3 rows; adds more as you fill them, up to 10 total.
          </p>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={onSave}
            className="rounded bg-gray-900 px-5 py-2 text-white hover:bg-black"
          >
            Save Profile
          </button>
          {saved && <span className="ml-3 text-sm text-green-600">Saved ✓</span>}
        </div>
      </section>

      {/* Profile Page Sections */}
      <section className="mt-6 rounded-2xl border bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Profile Page Sections</h2>
          <button
            className="rounded border px-3 py-1 text-sm"
            onClick={enableAllTemplateFeatures}
          >Enable all</button>
        </div>
        <p className="mt-1 text-sm text-gray-600">
          Enable or disable sections for the selected landing page template.
        </p>

        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {(
            [
              ['hero','Hero'],
              ['about','About'],
              ['services','Services'],
              ['gallery','Gallery'],
              ['testimonials','Testimonials'],
              ['faqs','FAQs'],
              ['contactCard','Contact card'],
            ] as Array<[keyof typeof profile.templateFeatures, string]>
          ).map(([k, label]) => (
            <label key={k} className="flex items-center gap-2 rounded border px-3 py-2">
              <input
                type="checkbox"
                checked={!!profile.templateFeatures[k]}
                onChange={(e) => setTemplateFeature(k, e.target.checked)}
              />
              <span className="text-sm">{label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* Dashboard Features */}
      <section className="mt-6 rounded-2xl border bg-white p-5">
        <h2 className="font-semibold">Dashboard Features</h2>
        <p className="mt-1 text-sm text-gray-600">Toggle the dashboard tiles available for your role.</p>

        <h4 className="mt-4 font-medium text-sm">Business tiles</h4>
        <TileToggles
          flags={flags}
          setFlag={setFlag}
          keys={[
            'alerts','currentProjects','trendingJobs',
            'insightsCore','insightsFinance','insightsOps',
            'kpis','pipeline','comms'
          ]}
        />

        {(role === 'PREMIUM' || role === 'ENTERPRISE') && (
          <>
            <h4 className="mt-4 font-medium text-sm">Premium / Enterprise tiles</h4>
            <TileToggles
              flags={flags}
              setFlag={setFlag}
              keys={[
                'leadsNew','leadFunnel','responseTime','hotLeads',
                'listings','expirations','calendar','priceAlerts',
                'clientLog','buyerSellerBoard','nurture','clientSatisfaction',
                'commissionForecast','closedTx','expenses','txDeadlines',
                'trafficAnalytics','socialPerf','emailPerf','reviews',
                'p_topBarKPIs'
              ]}
            />
          </>
        )}

        <div className="mt-4">
          <button
            type="button"
            className="rounded border px-4 py-2"
            onClick={resetToRoleDefaults}
          >
            Reset to role defaults
          </button>
        </div>
      </section>

      {/* QR Code (downloadable) */}
      <section className="mt-6 rounded-2xl border bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Your Profile QR Code</h2>
          <DownloadQRButton slug={publicSlug} />
        </div>
        <div className="mt-3 flex items-center gap-6">
          <div id="profile-qr" className="p-3 rounded-xl border bg-white">
            <QRCodeSVG value={`${window.location.origin}${internalPublicUrl}`} size={180} includeMargin />
          </div>
          <div className="text-sm text-gray-600">
            <p className="mb-1">
              Scanning sends people to: <span className="font-medium">{window.location.origin}{internalPublicUrl}</span>
            </p>
            <p>
              If “Use Existing Website” is enabled, visitors will be redirected immediately to your URL.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

/* ---------- helpers ---------- */

function isValidHttpUrl(str?: string) {
  if (!str) return false
  try {
    const u = new URL(str)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch { return false }
}

function TextField(props: { label: string; value: string; onChange: (v: string)=>void }) {
  return (
    <div>
      <label className="block text-sm font-medium">{props.label}</label>
      <input
        className="mt-1 w-full rounded-lg border px-3 py-2"
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
      />
    </div>
  )
}
function NumberField(props: { label: string; value: number; onChange: (v: number)=>void }) {
  return (
    <div>
      <label className="block text-sm font-medium">{props.label}</label>
      <input
        type="number"
        className="mt-1 w-full rounded-lg border px-3 py-2"
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value || 0))}
      />
    </div>
  )
}

function TileToggles({
  flags, setFlag, keys
}: {
  flags: Record<string, boolean>
  setFlag: (k: string, v: boolean) => void
  keys: string[]
}) {
  return (
    <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {keys.map(k => (
        <label key={k} className="flex items-center gap-2 rounded border px-3 py-2">
          <input
            type="checkbox"
            checked={!!flags[k]}
            onChange={(e) => setFlag(k, e.target.checked)}
          />
          <span className="text-sm">{k}</span>
        </label>
      ))}
    </div>
  )
}

/* ---------- file-upload gallery editor ---------- */
function GalleryUploader({
  items, onChange, onAdd, onRemove
}: {
  items: GalleryItem[]
  onChange: (items: GalleryItem[]) => void
  onAdd: (item: GalleryItem) => void
  onRemove: (index: number) => void
}) {
  const [rows, setRows] = useState<number>(Math.max(3, Math.min(items.length || 0, MAX_ROWS) || 3))
  const [limitReached, setLimitReached] = useState<boolean>(items.length >= MAX_ROWS)

  useEffect(() => {
    const filled = items.filter(it => !!it.imageUrl).length
    if (filled >= rows && rows < MAX_ROWS) setRows(r => Math.min(r + 1, MAX_ROWS))
    setLimitReached(items.length >= MAX_ROWS || rows >= MAX_ROWS)
  }, [items, rows])

  const onChooseFile = (idx: number, file?: File) => {
    if (!file) return
    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!ext || !['jpg','jpeg','png'].includes(ext)) {
      alert('Only JPEG/JPG/PNG files are allowed.')
      return
    }
    const objectUrl = URL.createObjectURL(file)
    const existing = [...items]
    if (idx < existing.length) {
      existing[idx] = { ...existing[idx], imageUrl: objectUrl }
      onChange(existing)
    } else {
      onAdd({ imageUrl: objectUrl, caption: '' })
    }
  }

  const remove = (idx: number) => {
    onRemove(idx)
    setRows(r => Math.max(3, Math.min(r, MAX_ROWS)))
  }

  return (
    <div className="space-y-3">
      {[...Array(rows)].map((_, idx) => {
        const it = items[idx]
        return (
          <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <div className="flex items-center gap-3">
              <div className="h-16 w-24 overflow-hidden rounded-lg border bg-gray-100">
                {it?.imageUrl ? (
                  <img src={it.imageUrl} alt={`Preview ${idx+1}`} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full grid place-items-center text-xs text-gray-500">No preview</div>
                )}
              </div>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={(e) => onChooseFile(idx, e.target.files?.[0])}
                className="text-sm file:mr-3 file:rounded-lg file:border file:bg-white hover:file:bg-gray-50"
              />
            </div>
            <input
              className="rounded border px-3 py-2"
              placeholder="Caption (optional)"
              value={it?.caption ?? ''}
              onChange={(e) => {
                const next = items.map((x, i) => i === idx ? { ...x, caption: e.target.value } : x)
                onChange(next)
              }}
            />
            {it ? (
              <button
                type="button"
                className="rounded bg-red-50 px-3 py-2 text-red-700 border border-red-200"
                onClick={() => remove(idx)}
              >
                Remove
              </button>
            ) : <div />}
          </div>
        )
      })}
      {limitReached && <div className="text-sm text-rose-600">Limit reached (10 rows max)</div>}
    </div>
  )
}

/* ---------- Download QR helper ---------- */
function DownloadQRButton({ slug }: { slug: string }) {
  const download = () => {
    const node = document.getElementById('profile-qr')
    if (!node) return
    const svg = node.querySelector('svg')
    if (!svg) return
    const svgData = new XMLSerializer().serializeToString(svg)
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = image.width * 2
      canvas.height = image.height * 2
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      canvas.toBlob((blob) => {
        if (!blob) return
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = `connectapro-qr-${slug}.png`
        link.click()
        URL.revokeObjectURL(link.href)
      }, 'image/png')
    }
    image.src = url
  }
  return (
    <button onClick={download} className="rounded border px-4 py-2 hover:bg-gray-50" title="Download QR as PNG">
      Download PNG
    </button>
  )
}
