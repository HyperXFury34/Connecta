// server/middleware.ts

import type { Request, Response, NextFunction, RequestHandler } from 'express'

/** Wrap async route handlers to forward errors to your error middleware */
export function asyncHandler<T extends RequestHandler>(fn: T) {
  return (req: any, res: any, next: NextFunction) =>
    Promise.resolve(fn(req, res, next)).catch(next)
}

/** Optional: enforce JSON requests (skip for GET/HEAD) */
export function requireJson(req: Request, res: Response, next: NextFunction) {
  if (req.method === 'GET' || req.method === 'HEAD') return next()
  const ct = req.headers['content-type'] || ''
  if (typeof ct === 'string' && ct.includes('application/json')) return next()
  return res.status(415).json({ error: 'content_type_required', expected: 'application/json' })
}
