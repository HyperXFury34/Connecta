// server/auth.ts
import { Router } from 'express'
import { Pool } from 'pg'
import { z } from 'zod'
import argon2 from 'argon2'
import crypto from 'crypto'

const router = Router()

// Expect a pool to be provided by index.ts via closure or module import.
// Here we re-use the connection config from env to make it standalone.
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

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = LoginSchema.parse(req.body)

    const { rows } = await pool.query(
      `SELECT id, name, email, password_hash FROM cap.app_user WHERE lower(email)=lower($1) LIMIT 1`,
      [email]
    )
    if (!rows.length) return res.status(401).json({ error: 'invalid_credentials' })

    const user = rows[0]
    const ok = user.password_hash ? await argon2.verify(user.password_hash, password) : false
    if (!ok) return res.status(401).json({ error: 'invalid_credentials' })

    // record login history
    await pool.query(
      `INSERT INTO cap.login_history (user_id, ip, user_agent) VALUES ($1, $2, $3)`,
      [user.id, req.ip || null, req.headers['user-agent'] || null]
    )

    // In a real app you'd issue a JWT or session cookie; we return a small payload for now.
    return res.json({
      ok: true,
      user: { id: user.id, name: user.name, email: user.email },
    })
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(400).json({ error: 'invalid_payload', details: e.flatten() })
    }
    console.error(e)
    return res.status(500).json({ error: 'server_error' })
  }
})

const ForgotSchema = z.object({ email: z.string().email() })
router.post('/forgot', async (req, res) => {
  try {
    const { email } = ForgotSchema.parse(req.body)

    const { rows } = await pool.query(
      `SELECT id FROM cap.app_user WHERE lower(email)=lower($1) LIMIT 1`,
      [email]
    )
    if (!rows.length) {
      // Don’t reveal existence; respond success anyway.
      return res.json({ ok: true })
    }

    const userId = rows[0].id
    const token = crypto.randomBytes(24).toString('hex')
    const expiresAt = new Date(Date.now() + 1000 * 60 * 30) // 30 min

    await pool.query(
      `INSERT INTO cap.password_reset (user_id, token, expires_at, used)
       VALUES ($1, $2, $3, false)`,
      [userId, token, expiresAt]
    )

    // TODO: Send email with reset link — placeholder only:
    // const resetUrl = `${process.env.APP_ORIGIN || 'http://localhost:5173'}/reset-password?token=${token}`
    // sendEmail(email, 'Reset your password', `Click here to reset: ${resetUrl}`)

    return res.json({ ok: true })
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(400).json({ error: 'invalid_payload', details: e.flatten() })
    }
    console.error(e)
    return res.status(500).json({ error: 'server_error' })
  }
})

const ResetSchema = z.object({
  token: z.string().min(10),
  newPassword: z.string().min(8),
})
router.post('/reset', async (req, res) => {
  try {
    const { token, newPassword } = ResetSchema.parse(req.body)
    const { rows } = await pool.query(
      `SELECT pr.user_id
         FROM cap.password_reset pr
        WHERE pr.token = $1
          AND pr.used = false
          AND pr.expires_at > now()
        LIMIT 1`,
      [token]
    )
    if (!rows.length) return res.status(400).json({ error: 'invalid_or_expired_token' })

    const userId = rows[0].user_id
    const hash = await argon2.hash(newPassword)

    await pool.query(`UPDATE cap.app_user SET password_hash=$1 WHERE id=$2`, [hash, userId])
    await pool.query(`UPDATE cap.password_reset SET used=true, used_at=now() WHERE token=$1`, [token])

    return res.json({ ok: true })
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(400).json({ error: 'invalid_payload', details: e.flatten() })
    }
    console.error(e)
    return res.status(500).json({ error: 'server_error' })
  }
})

export default router
