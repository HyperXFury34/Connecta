import { useEffect, useRef, useState } from 'react'
import Header from '../components/Header'
import { useAuth } from '../auth/AuthContext'
import type { Role } from '../auth/roles'
import { SignUpModal } from '../components/SignUpModal'
import { createJob, updateJob, type Job } from '../api/mock'
import { z } from 'zod'
import { useI18n } from '../i18n/i18n'
import ProSidebar from '../components/ProSidebar'
import { Link } from 'react-router-dom'

type Match = {
  id: string
  name: string
  distance: string
  availability: string
  rating: number
  reviews: number
  services: string[]
}

export default function PostJobPage() {
  const { t } = useI18n()

  /* ---------------- Validation ---------------- */
  const FormSchema = z.object({
    category: z.string().min(1, t('v_cat')),
    description: z.string().min(20, t('v_desc')),
    zip: z.string().regex(/^\d{5}$/, t('v_zip')),
    visibility: z.union([z.literal('PRIVATE'), z.literal('PUBLIC')]),
  })
  type FormState = z.infer<typeof FormSchema>

  const INITIAL_FORM: FormState = {
    category: '',
    description: '',
    zip: '',
    visibility: 'PRIVATE',
  }

  const CATEGORY_SUGGESTIONS = [
    'Roofing', 'Plumbing', 'Electrical', 'HVAC', 'Flooring', 'Tile & Stone',
    'Kitchen Remodel', 'Bath Remodel', 'Painting', 'Carpentry', 'Windows & Doors',
    'Landscaping', 'Fencing', 'Concrete', 'Solar', 'Gutters',
  ]

  const { user, setUser } = useAuth()

  const [form, setForm] = useState<FormState>(INITIAL_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})

  const [openSignup, setOpenSignup] = useState(false)
  const [posting, setPosting] = useState(false)
  const [loadingMatches, setLoadingMatches] = useState(false)

  const [jobSaved, setJobSaved] = useState(false)
  const [justActivated, setJustActivated] = useState(false)
  const [matches, setMatches] = useState<Match[]>([])

  // keep the last created job to update/publish/activate later
  const createdJobRef = useRef<Job | null>(null)

  const onChange = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  // -------- Prefill from query string (category & zip) --------
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const category = params.get('category')?.trim() || ''
    const zipParam = params.get('zip')?.trim() || ''

    // Normalize ZIP to digits only (max 5)
    const zip = zipParam ? (zipParam.match(/\d/g) || []).join('').slice(0, 5) : ''

    setForm((f) => {
      const next = { ...f }

      if (category) next.category = category
      if (zip) next.zip = zip

      // Only auto-fill description if it's blank so we don't overwrite user text
      if (!f.description) {
        const parts: string[] = []
        if (category) parts.push(`${t('post_desc_label').includes('Describe') ? 'Looking for' : 'Busco'} ${category}`)
        if (zip) parts.push(`${t('post_desc_label').includes('Describe') ? 'near' : 'cerca de'} ${zip}`)
        const lead = parts.length ? parts.join(' ') : (t('post_desc_label').includes('Describe') ? 'Looking for a local professional' : 'Busco un profesional local')
        next.description = `${lead}. ${t('post_desc_ph')}`
      }

      return next
    })

    // Clear field errors that we just helped fill
    setErrors((e) => ({
      ...e,
      category: category ? undefined : e.category,
      zip: zip ? undefined : e.zip,
      description: undefined,
    }))

    // Clear the query string so it doesn't repopulate on back/forward
    if (window.history && window.location.search) {
      const url = new URL(window.location.href)
      url.search = ''
      window.history.replaceState({}, '', url.toString())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t])

  // Clear results if viewer goes to Visitor/Logged out
  useEffect(() => {
    const role: Role | undefined = user?.role
    if (!role || role === 'VISITOR') {
      setMatches([])
      setJustActivated(false)
    }
  }, [user?.role])

  function validate(): boolean {
    const result = FormSchema.safeParse(form)
    if (result.success) {
      setErrors({})
      return true
    }
    const fieldErrors: Partial<Record<keyof FormState, string>> = {}
    for (const issue of result.error.issues) {
      const path = issue.path[0] as keyof FormState
      fieldErrors[path] = issue.message
    }
    setErrors(fieldErrors)
    return false
  }

  // ---------------- Actions ----------------

  // POST JOB (requires login). If visitor → show signup; after verify, continue post.
  async function handlePostJob(e: React.FormEvent) {
    e.preventDefault()

    if (!validate()) return

    const role: Role | undefined = user?.role
    if (!role || role === 'VISITOR') {
      setOpenSignup(true)
      return
    }

    await doCreateJobAndReset(user.id)
  }

  // SHOW PROFESSIONALS (BASIC+ only)
  async function handleShowPros(e: React.FormEvent) {
    e.preventDefault()

    if (!validate()) return

    const role: Role | undefined = user?.role
    if (!role || role === 'VISITOR') {
      setMatches([]) // extra safety: ensure nothing renders
      setOpenSignup(true)
      return
    }

    // Ensure an active job exists; if not, create and activate now
    if (!createdJobRef.current) {
      const quick = await doCreateJob(user.id, 'ACTIVE')
      createdJobRef.current = quick
      setJobSaved(true)
      setForm({ ...INITIAL_FORM }) // reset
    } else if (createdJobRef.current.status === 'DRAFT') {
      const updated = await updateJob(createdJobRef.current.id, { status: 'ACTIVE' })
      if (updated) createdJobRef.current = updated
    }

    setLoadingMatches(true)
    await fetchMatches()
    setLoadingMatches(false)
  }

  // After signup/verification, auto-post (for Post Job flow)
  async function onVerifiedFromModal() {
    setUser({ id: 'u1', role: 'BASIC' })
    setOpenSignup(false)
    setJustActivated(true)

    if (validate()) {
      await doCreateJobAndReset('u1')
    }
  }

  // ---------------- Helpers ----------------

  async function doCreateJobAndReset(ownerId: string) {
    setPosting(true)
    try {
      const job = await doCreateJob(ownerId, 'ACTIVE')
      createdJobRef.current = job
      setJobSaved(true)
      setForm({ ...INITIAL_FORM })
      // Clear the query string so the form doesn't re-populate on back/forward
      if (window.history && window.location.search) {
        const url = new URL(window.location.href)
        url.search = ''
        window.history.replaceState({}, '', url.toString())
      }
    } finally {
      setPosting(false)
    }
  }

  async function doCreateJob(ownerId: string, status: 'ACTIVE' | 'DRAFT') {
    const job = await createJob({
      ownerUserId: ownerId,
      category: form.category,
      description: form.description,
      zip: form.zip,
      visibility: form.visibility,
      status,
    })
    return job
  }

  // Mock matching
  async function fetchMatches() {
    await wait(350)
    setMatches([
      {
        id: 'm1',
        name: 'Acme Roofing',
        distance: '1.2 mi',
        availability: 'Available Thu',
        rating: 4.9,
        reviews: 120,
        services: ['Roofing', 'Gutters', 'Emergency tarp'],
      },
      {
        id: 'm2',
        name: 'BlueSky Remodel',
        distance: '2.0 mi',
        availability: 'Available this week',
        rating: 4.8,
        reviews: 96,
        services: ['Remodeling', 'Flooring', 'Tile'],
      },
      {
        id: 'm3',
        name: 'NorthStar Electric',
        distance: '2.3 mi',
        availability: 'Available Mon',
        rating: 4.9,
        reviews: 210,
        services: ['Electrical', 'EV charger installs'],
      },
    ])
  }

  function lead(type: 'click' | 'message' | 'appointment', m: Match) {
    console.log('lead_event', { type, pro_id: m.id, pro_name: m.name })
    alert(
      `${type === 'click' ? t('post_view') : type === 'message' ? t('post_msg') : t('post_appt')} — ${m.name}`
    )
  }

  const isBasicOrAbove = !!user && user.role !== 'VISITOR'

  return (
    <>
      <Header />

      <div className="mx-auto max-w-3xl px-6 py-8 text-gray-900 dark:text-gray-100">
        <ProSidebar />
        <h1 className="text-2xl font-bold">{t('post_title')}</h1>
        <p className="mt-1 text-gray-600 dark:text-gray-300">{t('post_intro')}</p>

        {/* Success banner after "Post Job" */}
        {jobSaved && (
          <div className="mt-4 rounded-lg border border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-900/30 px-4 py-3 text-green-800 dark:text-green-200">
            <div className="font-semibold">{t('post_success_t')}</div>
            <div className="text-sm">
              {t('post_success_d').replace('My Jobs', '')}
              <Link to="/my/jobs" className="underline">My Jobs</Link>.
            </div>
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={(e) => e.preventDefault()}>
          {/* Category (free text with suggestions) */}
          <div>
            <label className="block text-sm font-medium">{t('post_cat_label')}</label>
            <input
              list="categories"
              className={`mt-1 w-full rounded-lg border dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 ${errors.category ? 'border-red-500' : ''}`}
              placeholder={t('post_cat_ph')}
              value={form.category}
              onChange={(e) => onChange('category', e.target.value)}
              required
            />
            <datalist id="categories">
              {CATEGORY_SUGGESTIONS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium">{t('post_desc_label')}</label>
            <textarea
              className={`mt-1 w-full rounded-lg border dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 ${errors.description ? 'border-red-500' : ''}`}
              rows={5}
              placeholder={t('post_desc_ph')}
              value={form.description}
              onChange={(e) => onChange('description', e.target.value)}
              required
            />
            {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
          </div>

          {/* Zip + Visibility */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium">{t('post_zip_label')}</label>
              <input
                className={`mt-1 w-full rounded-lg border dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 ${errors.zip ? 'border-red-500' : ''}`}
                placeholder="e.g., 75001"
                inputMode="numeric"
                pattern="[0-9]*"
                value={form.zip}
                onChange={(e) => onChange('zip', e.target.value)}
                required
              />
              {errors.zip && <p className="mt-1 text-xs text-red-600">{errors.zip}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium">{t('post_vis_label')}</label>
              <select
                className="mt-1 w-full rounded-lg border dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2"
                value={form.visibility}
                onChange={(e) => onChange('visibility', e.target.value as 'PRIVATE' | 'PUBLIC')}
              >
                <option value="PRIVATE">{t('post_vis_private')}</option>
                <option value="PUBLIC">{t('post_vis_public')}</option>
              </select>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={handlePostJob}
              disabled={posting}
              className="rounded-lg bg-gray-900 px-5 py-2 font-semibold text-white hover:bg-black disabled:opacity-60"
            >
              {posting ? '…' : t('post_btn_post')}
            </button>

            <button
              onClick={handleShowPros}
              disabled={loadingMatches}
              className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {loadingMatches ? '…' : t('post_btn_show')}
            </button>
          </div>
        </form>

        {/* Results (HARD-GATED): render only if BASIC+ */}
        {isBasicOrAbove && matches.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">{t('post_matches_t')}</h2>
              {justActivated && (
                <span className="text-sm text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-900 px-2 py-1 rounded">
                  {t('post_matches_unlocked')}
                </span>
              )}
            </div>

            <div className="mt-4 space-y-4">
              {matches.map((m) => (
                <div key={m.id} className="rounded-2xl border dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-lg font-semibold">{m.name}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-300">
                        {m.distance} • {m.availability} • {m.rating} ★ ({m.reviews} reviews)
                      </div>
                      <div className="mt-1 text-sm text-gray-600 dark:text-gray-300">{m.services.join(' • ')}</div>
                    </div>
                    <div className="flex gap-2">
                      <button className="rounded bg-gray-900 px-3 py-1 text-white" onClick={() => lead('click', m)}>
                        {t('post_view')}
                      </button>
                      <button className="rounded bg-indigo-600 px-3 py-1 text-white" onClick={() => lead('message', m)}>
                        {t('post_msg')}
                      </button>
                      <button className="rounded bg-green-600 px-3 py-1 text-white" onClick={() => lead('appointment', m)}>
                        {t('post_appt')}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {form.visibility === 'PUBLIC' && (
              <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
                {t('post_public_msg')}
              </p>
            )}
          </div>
        )}

        <SignUpModal
          open={openSignup}
          onClose={() => setOpenSignup(false)}
          onVerified={onVerifiedFromModal}
        />
      </div>
    </>
  )
}

function wait(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}
