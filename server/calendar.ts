// server/calendar.ts
import { Router } from 'express'
import { Pool } from 'pg'
import { z } from 'zod'
import { asyncHandler } from './middleware'

const router = Router()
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

const ensureSQL = `
CREATE TABLE IF NOT EXISTS cap.calendar_event (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID,
  title TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at   TIMESTAMPTZ,
  location TEXT,
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
`
pool.query(ensureSQL).catch((e) => console.error('[calendar.ensure] ', e))

// List events in a window
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { from, to } = req.query as { from?: string; to?: string }
    const a = from ? new Date(from) : new Date(Date.now() - 1000 * 60 * 60 * 24 * 7)
    const b = to ? new Date(to) : new Date(Date.now() + 1000 * 60 * 60 * 24 * 21)
    const { rows } = await pool.query(
      `SELECT * FROM cap.calendar_event
       WHERE starts_at >= $1 AND starts_at < $2
       ORDER BY starts_at ASC`,
      [a, b]
    )
    res.json(rows)
  })
)

// Create event
const CreateSchema = z.object({
  title: z.string().min(1),
  starts_at: z.string(), // ISO
  ends_at: z.string().optional(),
  location: z.string().optional(),
  meta: z.record(z.any()).optional(),
})
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const d = CreateSchema.parse(req.body)
    const { rows } = await pool.query(
      `INSERT INTO cap.calendar_event (title, starts_at, ends_at, location, meta)
       VALUES ($1,$2,$3,$4,$5::jsonb)
       RETURNING *`,
      [d.title, new Date(d.starts_at), d.ends_at ? new Date(d.ends_at) : null, d.location || null, JSON.stringify(d.meta || {})]
    )
    res.status(201).json(rows[0])
  })
)

// Update event
const UpdateSchema = z.object({
  id: z.number().int(),
  title: z.string().min(1).optional(),
  starts_at: z.string().optional(),
  ends_at: z.string().optional(),
  location: z.string().optional(),
  meta: z.record(z.any()).optional(),
})
router.put(
  '/',
  asyncHandler(async (req, res) => {
    const d = UpdateSchema.parse(req.body)
    const fields: string[] = []
    const values: any[] = []
    let idx = 1

    if (d.title !== undefined) { fields.push(`title=$${idx++}`); values.push(d.title) }
    if (d.starts_at !== undefined) { fields.push(`starts_at=$${idx++}`); values.push(new Date(d.starts_at)) }
    if (d.ends_at !== undefined) { fields.push(`ends_at=$${idx++}`); values.push(d.ends_at ? new Date(d.ends_at) : null) }
    if (d.location !== undefined) { fields.push(`location=$${idx++}`); values.push(d.location || null) }
    if (d.meta !== undefined) { fields.push(`meta=$${idx++}`); values.push(JSON.stringify(d.meta)) }

    if (!fields.length) return res.status(400).json({ error: 'no_fields_to_update' })

    values.push(d.id)
    const sql = `UPDATE cap.calendar_event SET ${fields.join(', ')} WHERE id=$${idx} RETURNING *`
    const { rows } = await pool.query(sql, values)
    res.json(rows[0])
  })
)

// Delete event
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id)
    await pool.query(`DELETE FROM cap.calendar_event WHERE id=$1`, [id])
    res.json({ ok: true })
  })
)

export default router
