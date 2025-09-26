// server/seed.ts
import 'dotenv/config'
import { Pool } from 'pg'
import argon2 from 'argon2'

async function main() {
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

  // Ensure base tables exist (idempotent; mirrors routers)
  await pool.query(`
    CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
    CREATE EXTENSION IF NOT EXISTS pgcrypto;

    CREATE SCHEMA IF NOT EXISTS cap;

    CREATE TABLE IF NOT EXISTS cap.app_user (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone_e164 TEXT,
      password_hash TEXT,
      role TEXT NOT NULL DEFAULT 'BASIC',
      trades JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS cap.login_history (
      id BIGSERIAL PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES cap.app_user(id) ON DELETE CASCADE,
      at TIMESTAMPTZ NOT NULL DEFAULT now(),
      ip TEXT,
      user_agent TEXT
    );
    CREATE TABLE IF NOT EXISTS cap.password_reset (
      id BIGSERIAL PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES cap.app_user(id) ON DELETE CASCADE,
      token TEXT NOT NULL UNIQUE,
      expires_at TIMESTAMPTZ NOT NULL,
      used BOOLEAN NOT NULL DEFAULT false,
      used_at TIMESTAMPTZ
    );

    CREATE TABLE IF NOT EXISTS cap.contact (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      full_name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      role TEXT,
      tags TEXT[] NOT NULL DEFAULT '{}',
      preferred_comm TEXT,
      stage TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS cap.contact_document (
      id BIGSERIAL PRIMARY KEY,
      contact_id UUID NOT NULL REFERENCES cap.contact(id) ON DELETE CASCADE,
      file_name TEXT NOT NULL,
      description TEXT,
      mime_type TEXT,
      stored_path TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS cap.message (
      id BIGSERIAL PRIMARY KEY,
      contact_id UUID,
      user_id UUID,
      direction TEXT NOT NULL DEFAULT 'out',
      channel TEXT NOT NULL DEFAULT 'email',
      subject TEXT,
      body TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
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
  `)

  // Seed user
  const email = 'allen@connectapro.biz'
  const name = '9of8'
  const phone_e164 = '+19195550000'
  const role = 'PREMIUM'
  const trades: string[] = ['Realtor', 'General Contractor', 'Business Owner']
  const password_hash = await argon2.hash('Pass123')

  const { rows: userRows } = await pool.query(
    `INSERT INTO cap.app_user (name, email, phone_e164, password_hash, role, trades)
     VALUES ($1,$2,$3,$4,$5,$6::jsonb)
     ON CONFLICT (email) DO UPDATE SET
       name=EXCLUDED.name,
       phone_e164=EXCLUDED.phone_e164,
       password_hash=EXCLUDED.password_hash,
       role=EXCLUDED.role,
       trades=EXCLUDED.trades
     RETURNING id`,
    [name, email, phone_e164, password_hash, role, JSON.stringify(trades)]
  )
  const userId = userRows[0].id

  // Contacts (mix Realtor + GC + Business Owner)
  const contacts = [
    ['Alex Rivera','alex.r@example.com','(919) 555-1111','Realtor',['hot','buyer'],'text','New Lead'],
    ['Priya Patel','priya.p@example.com','(919) 555-2222','Realtor',['nurture'],'email','Contacted'],
    ['Sam Yu','sam.y@example.com','(919) 555-3333','Realtor',['seller'],'call','Appointment Set'],
    ['Taylor Alvarez','t.alvarez@example.com','(919) 555-4444','General Contractor',['roof','priority'],'text','Proposal'],
    ['Chris Harris','c.harris@example.com','(919) 555-5555','General Contractor',['deck'],'email','Negotiation'],
    ['Dana Chen','d.chen@example.com','(919) 555-6666','Business Owner',['referral'],'email','Active Client'],
  ] as const

  const contactInserts = await Promise.all(contacts.map(c =>
    pool.query(
      `INSERT INTO cap.contact (full_name,email,phone,role,tags,preferred_comm,stage)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT DO NOTHING
       RETURNING id, full_name`,
      [c[0], c[1], c[2], c[3], c[4], c[5], c[6]]
    )
  ))
  const inserted = contactInserts.map(r => r.rows[0]).filter(Boolean) as Array<{id:string; full_name:string}>

  // Documents for a couple of contacts
  for (const row of inserted.slice(0,3)) {
    await pool.query(
      `INSERT INTO cap.contact_document (contact_id,file_name,description,mime_type,stored_path)
       VALUES ($1,$2,$3,$4,$5)`,
      [row.id, 'preapproval.pdf', 'Pre-approval letter', 'application/pdf', 'uploads/sample/preapproval.pdf']
    )
  }

  // Messages (shared “Messaging” page)
  for (const row of inserted) {
    await pool.query(
      `INSERT INTO cap.message (contact_id, user_id, channel, subject, body)
       VALUES ($1,$2,'email',$3,$4)`,
      [row.id, userId, `Hello ${row.full_name}`, `Hi ${row.full_name}, this is a seeded message.`]
    )
  }

  // Calendar events (used by Dashboard and /calendar)
  const now = new Date('2026-09-17T00:00:00Z')
  const add = (days: number, title: string) =>
    new Date(now.getTime() + days*24*3600*1000).toISOString()

  const events = [
    { title: 'Show 55 Pine Ave', starts_at: add(1,'') },
    { title: 'CMA consult — Maple Dr', starts_at: add(2,'') },
    { title: 'Photo shoot — Birch Ln', starts_at: add(3,'') },
    { title: 'Concrete pour — Ridgeview', starts_at: add(1,'') },
    { title: 'Framing walkthrough — Oakridge', starts_at: add(2,'') },
    { title: 'Roof delivery — Westbrook', starts_at: add(5,'') },
  ]
  for (const ev of events) {
    await pool.query(
      `INSERT INTO cap.calendar_event (user_id,title,starts_at,location,meta)
       VALUES ($1,$2,$3,$4,$5)`,
      [userId, ev.title, ev.starts_at, null, JSON.stringify({ seeded:true })]
    )
  }

  console.log('Seed complete.')
  await pool.end()
}

main().catch(e => { console.error(e); process.exit(1) })
