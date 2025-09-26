// src/api/mock.ts

// ---------- Types ----------
export type JobVisibility = 'PRIVATE' | 'PUBLIC'
export type JobStatus = 'DRAFT' | 'ACTIVE'

export type Job = {
  id: string
  ownerUserId: string
  category: string
  description: string
  zip: string
  visibility: JobVisibility
  status: JobStatus
  createdAt: number
  updatedAt: number
}

export type PublicJobCard = {
  id: string
  category: string
  summary: string
  zip: string
  distance: string
  timeWindow: string
  photos?: string[]
  ownerUserId?: string
}

export type InterestPayload = { jobId: string; proId: string }

// ---------- In-memory “DB” ----------
const _jobs: Job[] = []
// jobId -> Set of proIds who clicked "I'm Interested"
const _interests: Record<string, Set<string>> = {}

const _publicSeed: PublicJobCard[] = [
  {
    id: 'seed-101',
    category: 'Roofing',
    summary: 'Small leak near chimney • 2-story',
    zip: '75001',
    distance: '1.8 mi',
    timeWindow: 'This week',
    photos: ['/cat-roof.jpg'],
  },
  {
    id: 'seed-102',
    category: 'Electrical',
    summary: 'EV charger install in garage',
    zip: '75002',
    distance: '3.2 mi',
    timeWindow: 'Next 7–10 days',
    photos: ['/cat-electric.jpg'],
  },
  {
    id: 'seed-103',
    category: 'Flooring',
    summary: 'Replace carpet with LVP • ~600 sq ft',
    zip: '75003',
    distance: '4.0 mi',
    timeWindow: 'Flexible',
    photos: ['/cat-floor.jpg'],
  },
]

function _derivePublicBoard(): PublicJobCard[] {
  const derived: PublicJobCard[] = _jobs
    .filter((j) => j.visibility === 'PUBLIC' && j.status !== 'DRAFT')
    .map((j) => ({
      id: `pub-${j.id}`,
      category: j.category,
      summary: j.description.slice(0, 90),
      zip: j.zip,
      distance: 'nearby',
      timeWindow: 'Soon',
      ownerUserId: j.ownerUserId,
    }))
  return [..._publicSeed, ...derived]
}

function wait(ms = 350) {
  return new Promise((r) => setTimeout(r, ms))
}

let _idCounter = 1
function _newId(prefix: string) {
  return `${prefix}-${_idCounter++}`
}

// ---------- Fake email ----------
function getUserEmail(userId: string) {
  // Mock lookup: replace with real user email lookup when you have auth
  return `${userId}@example.com`
}

export async function sendEmail(to: string, subject: string, body: string) {
  await wait(150)
  // Mock: log to console as the “email”
  console.log('[EMAIL]', { to, subject, body })
  return { ok: true }
}

export async function sendInterestDigest(jobId: string) {
  const job = _jobs.find((j) => j.id === jobId)
  if (!job) return { ok: false }
  const to = getUserEmail(job.ownerUserId)

  const pros = Array.from(_interests[jobId] ?? [])
  const subject = `Pros interested in your job #${job.id} (${job.category})`
  const body =
    pros.length === 0
      ? `So far no pros have expressed interest in your job "${job.category}" near ${job.zip}.`
      : `The following professionals expressed interest in your job "${job.category}" near ${job.zip}:\n\n` +
        pros.map((p) => `• ${p}`).join('\n') +
        `\n\nReply to this email (or sign in) to contact them.`

  return sendEmail(to, subject, body)
}

// ---------- Jobs API ----------
export async function createJob(params: Omit<Job, 'id' | 'createdAt' | 'updatedAt' | 'status'> & { status?: JobStatus }): Promise<Job> {
  await wait(200)
  const now = Date.now()
  const job: Job = {
    id: _newId('job'),
    status: params.status ?? 'DRAFT',
    createdAt: now,
    updatedAt: now,
    ...params,
  }
  _jobs.push(job)
  return job
}

export async function listMyJobs(ownerUserId: string): Promise<Job[]> {
  await wait(200)
  return _jobs.filter((j) => j.ownerUserId === ownerUserId).sort((a, b) => b.createdAt - a.createdAt)
}

export async function updateJob(jobId: string, patch: Partial<Pick<Job, 'visibility' | 'status' | 'category' | 'description' | 'zip'>>): Promise<Job | null> {
  await wait(200)
  const idx = _jobs.findIndex((j) => j.id === jobId)
  if (idx === -1) return null
  _jobs[idx] = { ..._jobs[idx], ...patch, updatedAt: Date.now() }
  return _jobs[idx]
}

// ---------- Public Board API ----------
export async function fetchPublicJobs(): Promise<PublicJobCard[]> {
  await wait(200)
  return _derivePublicBoard()
}

export async function expressInterest(payload: InterestPayload): Promise<{ ok: true }> {
  await wait(200)
  // record interest
  if (!_interests[payload.jobId]) _interests[payload.jobId] = new Set<string>()
  _interests[payload.jobId].add(payload.proId)

  // notify job owner with a digest
  await sendInterestDigest(payload.jobId)

  console.log('pro_interest', payload)
  return { ok: true }
}
