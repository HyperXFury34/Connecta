// server/contacts.ts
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

// Ensure tables used by Leads & Contacts
const ensureSQL = `
CREATE TABLE IF NOT EXISTS cap.contact (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  role TEXT, -- Realtor|General Contractor|Business Owner|Buyer|Seller etc.
  tags TEXT[] NOT NULL DEFAULT '{}',
  preferred_comm TEXT, -- text|call|email
  stage TEXT, -- New Lead|Contacted|Appointment Set|Active Client|Under Contract|Closed
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cap.contact_document (
  id BIGSERIAL PRIMARY KEY,
  contact_id UUID NOT NULL REFERENCES cap.contact(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  description TEXT,
  mime_type TEXT,
  stored_path TEXT,  -- local path or cloud key (S3/Drive)
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
`
pool.query(ensureSQL).catch((e) => console.error('[contacts.ensure] ', e))

// List contacts (basic)
router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const { rows } = await pool.query(
      `SELECT id, full_name, email, phone, role, tags, preferred_comm, stage, created_at
       FROM cap.contact
       ORDER BY lower(full_name) ASC
       LIMIT 500`
    )
    res.json(rows)
  })
)

// Upsert a contact (simple)
const UpsertSchema = z.object({
  id: z.string().uuid().optional(),
  full_name: z.string().min(2),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  role: z.string().optional().nullable(),
  tags: z.array(z.string()).optional().default([]),
  preferred_comm: z.string().optional().nullable(),
  stage: z.string().optional().nullable(),
})
router.post(
  '/upsert',
  asyncHandler(async (req, res) => {
    const data = UpsertSchema.parse(req.body)

    if (data.id) {
      const { rows } = await pool.query(
        `UPDATE cap.contact
           SET full_name=$2, email=$3, phone=$4, role=$5, tags=$6, preferred_comm=$7, stage=$8
         WHERE id=$1
         RETURNING *`,
        [data.id, data.full_name, data.email, data.phone, data.role, data.tags, data.preferred_comm, data.stage]
      )
      return res.json(rows[0])
    } else {
      const { rows } = await pool.query(
        `INSERT INTO cap.contact (full_name, email, phone, role, tags, preferred_comm, stage)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         RETURNING *`,
        [data.full_name, data.email, data.phone, data.role, data.tags, data.preferred_comm, data.stage]
      )
      return res.status(201).json(rows[0])
    }
  })
)

// Attach a document record (metadata only; upload handling is client-side or to be wired later)
const DocSchema = z.object({
  contact_id: z.string().uuid(),
  file_name: z.string().min(1),
  description: z.string().optional().nullable(),
  mime_type: z.string().optional().nullable(),
  stored_path: z.string().optional().nullable(), // e.g. "uploads/xyz.pdf" or "s3://bucket/key"
})
router.post(
  '/documents',
  asyncHandler(async (req, res) => {
    const d = DocSchema.parse(req.body)
    const { rows } = await pool.query(
      `INSERT INTO cap.contact_document (contact_id, file_name, description, mime_type, stored_path)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING *`,
      [d.contact_id, d.file_name, d.description || null, d.mime_type || null, d.stored_path || null]
    )
    res.status(201).json(rows[0])
  })
)

// List documents for a contact
router.get(
  '/:id/documents',
  asyncHandler(async (req, res) => {
    const id = req.params.id
    const { rows } = await pool.query(
      `SELECT * FROM cap.contact_document WHERE contact_id=$1 ORDER BY created_at DESC`,
      [id]
    )
    res.json(rows)
  })
)

export default router
