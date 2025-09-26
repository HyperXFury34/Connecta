import 'dotenv/config'
import express, { type Request, type Response, type NextFunction } from 'express'
import cors from 'cors'
import { Pool } from 'pg'
import { z } from 'zod'
import { parsePhoneNumber } from 'libphonenumber-js'
import argon2 from 'argon2'

// If these files exist (recommended), the imports will work.
// If you haven't created them yet, comment these lines until you do.
import calendarRoutes from './calendar'
import messageRoutes from './messages'
import contactsRoutes from './contacts'
import authRoutes from './auth'

// -------------------- PG: pool --------------------
const pool = new Pool(
  process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        host: process.env.PGHOST || 'localhost',
        port: Number(process.env.PGPORT || 5432),
        user: process.env.PGUSER || 'cap_user',
        password: process.env.PGPASSWORD || '',
        database: process.env.PGDATABASE || 'cap_local'
      }
)

// -------------------- App --------------------
const app = express()
app.use(express.json())
app.use('/auth', authRoutes)

const corsOrigin =
  process.env.CORS_ORIGIN?.split(',').map((s) => s.trim()) || ['http://localhost:5173']
app.use(
  cors({
    origin: corsOrigin,
    credentials: true
  })
)

// -------------------- Helpers --------------------
function normalizePhoneToE164(input: string): string {
  const trimmed = (input || '').trim()
  if (!trimmed) throw new Error('Phone is required')
  // Already E.164?
  if (/^\+[\d]{7,15}$/.test(trimmed)) return trimmed
  const p = parsePhoneNumber(trimmed, 'US')
  if (!p?.isValid()) throw new Error('Invalid phone number — must be a real number (E.164).')
  return p.number
}

// Heuristic to discourage throwaway/alias emails during registration
function looksLikeThrowawayEmail(email: string): boolean {
  const e = email.toLowerCase()
  if (e.includes('+')) return true
  if (/\b(temp|test|spam|fake|noreply|no-reply)\b/.test(e)) return true
  if (/@example\.(com|org|net)$/.test(e)) return true
  return false
}

// -------------------- Schemas --------------------
const RoleEnum = z.enum(['BASIC', 'PREMIUM'])
const RegisterSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  email: z.string().email('Please enter a valid email'),
  phone: z.string().min(7, 'Please enter a valid phone'),
  role: RoleEnum, // "needing a professional" -> BASIC, "I am a professional" -> PREMIUM
  trades: z.array(z.string()).optional(),
  password: z.string().min(8, 'Password must be at least 8 characters').optional()
})

// -------------------- Health --------------------
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ ok: true })
  } catch {
    res.status(500).json({ ok: false, error: 'db_unreachable' })
  }
})

// -------------------- Registration --------------------
/**
 * POST /api/register
 * Body: { name, email, phone, role, trades?, password? }
 * - Validates payload (zod)
 * - Normalizes phone to E.164
 * - Rejects fake/alias emails (heuristic)
 * - Ensures unique email/phone in cap.app_user
 * - Hashes password if provided (argon2)
 * - Inserts row; returns user id + nextStep
 */
app.post('/api/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = RegisterSchema.parse(req.body)
    const email = parsed.email.trim()
    const name = parsed.name.trim()
    const role = parsed.role
    const trades = Array.isArray(parsed.trades) ? parsed.trades : []
    const phone_e164 = normalizePhoneToE164(parsed.phone)

    if (looksLikeThrowawayEmail(email)) {
      return res
        .status(400)
        .json({ error: 'Please use a real email address (no aliases/temporary emails).' })
    }

    // Uniqueness checks
    {
      const { rows } = await pool.query(
        `SELECT 1 FROM cap.app_user WHERE lower(email) = lower($1) LIMIT 1`,
        [email]
      )
      if (rows.length) return res.status(409).json({ error: 'Email already registered' })
    }
    {
      const { rows } = await pool.query(
        `SELECT 1 FROM cap.app_user WHERE phone_e164 = $1 LIMIT 1`,
        [phone_e164]
      )
      if (rows.length) return res.status(409).json({ error: 'Phone number already registered' })
    }

    let password_hash: string | null = null
    if (parsed.password) {
      password_hash = await argon2.hash(parsed.password)
    }

    const insertSQL = `
      INSERT INTO cap.app_user (name, email, phone_e164, password_hash, role, trades)
      VALUES ($1, $2, $3, $4, $5, $6::jsonb)
      RETURNING id, created_at
    `
    const { rows } = await pool.query(insertSQL, [
      name,
      email,
      phone_e164,
      password_hash,
      role,
      JSON.stringify(trades)
    ])
    const user = rows[0]

    // TODO(EMAIL/SMS): add verification here when you’re ready.

    return res.status(201).json({
      ok: true,
      userId: user.id,
      nextStep: 'verify'
    })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'invalid_payload', details: err.flatten() })
    }
    if (err instanceof Error && /phone/i.test(err.message)) {
      return res.status(400).json({ error: err.message })
    }
    return next(err)
  }
})

// -------------------- Mount feature routes --------------------
// These expect you to have matching files that use the same Pool config.
// If you don’t have them yet, comment these 3 lines for now.
app.use('/calendar', calendarRoutes)
app.use('/messages', messageRoutes)
app.use('/contacts', contactsRoutes)

// -------------------- Error handler --------------------
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[server error]', err)
  res.status(500).json({ error: 'server_error' })
})

// -------------------- Start --------------------
const port = Number(process.env.PORT || 4000)
app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`)
  console.log(`CORS allowed origins: ${corsOrigin.join(', ')}`)
})
