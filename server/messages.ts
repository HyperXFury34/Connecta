// server/messages.ts
import { Router } from 'express'
import { Pool } from 'pg'
import { z } from 'zod'
import { asyncHandler } from './middleware'

const router = Router()

// Local pool (keeps this router standalone)
const pool = new Pool(
  process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        host: process.env.PGHOST || 'localhost',
        port: Number(process.env.PGPORT || 5432),
        user: process.env.PGUSER || 'cap_user',
        password: process.env.PGPASSWORD || '',
        database: process.env.PGDATABASE || 'cap_local',
      }
)

// (Safe) ensure table exists (idempotent)
const ensureSQL = `
CREATE TABLE IF NOT EXISTS cap.message (
  id BIGSERIAL PRIMARY KEY,
  contact_id UUID,
  user_id UUID,
  direction TEXT NOT NULL DEFAULT 'out', -- 'in' | 'out'
  channel TEXT NOT NULL DEFAULT 'email', -- 'email' | 'sms' | 'call'
  subject TEXT,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
`
pool.query(ensureSQL).catch((e) => console.error('[messages.ensure] ', e))

// List messages (optionally by contact_id)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { contact_id } = req.query
    if (contact_id) {
      const { rows } = await pool.query(
        `SELECT * FROM cap.message WHERE contact_id = $1 ORDER BY created_at DESC`,
        [contact_id]
      )
      return res.json(rows)
    }
    const { rows } = await pool.query(`SELECT * FROM cap.message ORDER BY created_at DESC LIMIT 200`)
    return res.json(rows)
  })
)

// Send / log a message
const SendSchema = z.object({
  contact_id: z.string().uuid().optional(),
  user_id: z.string().uuid().optional(),
  channel: z.enum(['email', 'sms', 'call']).default('email'),
  subject: z.string().optional(),
  body: z.string().min(1),
})
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = SendSchema.parse(req.body)

    // PLACEHOLDER: integrate with real providers here
    // e.g. nodemailer / twilio (commented out per your rules)

    const { rows } = await pool.query(
      `INSERT INTO cap.message (contact_id, user_id, channel, subject, body)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING *`,
      [data.contact_id || null, data.user_id || null, data.channel, data.subject || null, data.body]
    )
    return res.status(201).json(rows[0])
  })
)

export default router
