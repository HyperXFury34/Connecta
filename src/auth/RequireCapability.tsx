// src/auth/RequireCapability.tsx
import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import { can, type Capability } from './roles'

export function RequireCapability({
  capability,
  children,
}: {
  capability: Capability
  children: React.ReactNode
}) {
  const { user, effectiveRole } = useAuth()
  const navigate = useNavigate()

  const allowed = !!effectiveRole && can(effectiveRole, capability)

  useEffect(() => {
    if (!allowed) {
      // Set a one-shot notice for Shell to show
      sessionStorage.setItem('cap_notice', 'Please log in on the home page to continue.')
      navigate('/', { replace: true })
    }
  }, [allowed, navigate])

  if (!allowed) return null
  return <>{children}</>
}
