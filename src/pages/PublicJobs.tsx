import { useEffect, useState } from 'react'
import { fetchPublicJobs, expressInterest, type PublicJobCard } from '../api/mock'
import { useAuth } from '../auth/AuthContext'

export default function PublicJobsPage() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState<PublicJobCard[]>([])
  const [loading, setLoading] = useState(true)
  const [interested, setInterested] = useState<Record<string, boolean>>({})

  useEffect(() => {
    (async () => {
      const data = await fetchPublicJobs()
      setJobs(data)
      setLoading(false)
    })()
  }, [])

  async function onInterested(jobId: string) {
    if (!user) return
    await expressInterest({ jobId, proId: user.id })
    setInterested((m) => ({ ...m, [jobId]: true }))
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <h1 className="text-2xl font-bold">Job Opportunities</h1>
      <p className="mt-1 text-gray-600">
        PII-free job posts from homeowners. Click “I’m Interested” to raise your hand—homeowners choose who to contact.
      </p>

      {loading ? (
        <div className="mt-6 text-gray-600">Loading…</div>
      ) : jobs.length === 0 ? (
        <div className="mt-6 text-gray-600">No jobs right now. Check back soon.</div>
      ) : (
        <div className="mt-6 space-y-4">
          {jobs.map((j) => (
            <div key={j.id} className="rounded-2xl border bg-white p-4">
              <div className="flex gap-4">
                <div
                  className="w-32 h-24 shrink-0 rounded-lg bg-gray-100 bg-center bg-cover"
                  style={{ backgroundImage: `url('${(j.photos && j.photos[0]) || '/cat-remodel.jpg'}')` }}
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="font-semibold">{j.category}</div>
                    <div className="text-sm text-gray-600">
                      {j.distance} • {j.timeWindow}
                    </div>
                  </div>
                  <div className="mt-1 text-sm text-gray-700">{j.summary}</div>
                  <div className="mt-1 text-xs text-gray-500">Near ZIP {j.zip}</div>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      className="rounded bg-indigo-600 px-3 py-1 text-white hover:bg-indigo-700 disabled:opacity-60"
                      onClick={() => onInterested(j.id)}
                      disabled={!!interested[j.id]}
                    >
                      {interested[j.id] ? "Interest recorded" : "I'm Interested"}
                    </button>
                    <button
                      className="rounded border px-3 py-1 text-gray-800"
                      onClick={() => alert('Bookmarked (demo)')}
                    >
                      Bookmark
                    </button>
                    <span className="text-xs text-gray-500">
                      No homeowner PII shown until they reach out.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
