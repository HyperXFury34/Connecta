import { useEffect, useState } from 'react'
import { listMyJobs, updateJob, type Job } from '../api/mock'
import { useAuth } from '../auth/AuthContext'

export default function MyJobsPage() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      if (!user) return
      setLoading(true)
      const data = await listMyJobs(user.id)
      setJobs(data)
      setLoading(false)
    })()
  }, [user])

  async function toggleVisibility(job: Job) {
    const next = job.visibility === 'PRIVATE' ? 'PUBLIC' : 'PRIVATE'
    const updated = await updateJob(job.id, { visibility: next })
    if (!updated) return
    setJobs((arr) => arr.map((j) => (j.id === job.id ? updated : j)))
  }

  async function toggleStatus(job: Job) {
    const next = job.status === 'ACTIVE' ? 'DRAFT' : 'ACTIVE'
    const updated = await updateJob(job.id, { status: next })
    if (!updated) return
    setJobs((arr) => arr.map((j) => (j.id === job.id ? updated : j)))
  }

  if (!user) {
    return <div className="p-8">Please sign in to view your jobs.</div>
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <h1 className="text-2xl font-bold">My Jobs</h1>
      <p className="mt-1 text-gray-600">Manage visibility (Private/Public) and status (Draft/Active).</p>

      {loading ? (
        <div className="mt-6 text-gray-600">Loading…</div>
      ) : jobs.length === 0 ? (
        <div className="mt-6 text-gray-600">You haven’t posted any jobs yet.</div>
      ) : (
        <div className="mt-6 space-y-4">
          {jobs.map((j) => (
            <div key={j.id} className="rounded-2xl border bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-lg font-semibold">
                    {j.category} <span className="text-sm text-gray-500">#{j.id}</span>
                  </div>
                  <div className="text-sm text-gray-600">ZIP {j.zip} • {new Date(j.createdAt).toLocaleString()}</div>
                  <p className="mt-1 text-sm text-gray-700">{j.description}</p>
                  <div className="mt-2 text-xs text-gray-600">
                    Visibility: <strong>{j.visibility}</strong> • Status: <strong>{j.status}</strong>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    className="rounded bg-gray-900 px-3 py-1 text-white"
                    onClick={() => toggleStatus(j)}
                  >
                    {j.status === 'ACTIVE' ? 'Set Draft' : 'Activate'}
                  </button>
                  <button
                    className="rounded bg-blue-600 px-3 py-1 text-white"
                    onClick={() => toggleVisibility(j)}
                  >
                    {j.visibility === 'PUBLIC' ? 'Make Private' : 'Make Public'}
                  </button>
                </div>
              </div>
              {j.visibility === 'PUBLIC' && j.status === 'ACTIVE' && (
                <p className="mt-2 text-xs text-green-700">
                  This job is visible on the public opportunities board (no personal info shown).
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
