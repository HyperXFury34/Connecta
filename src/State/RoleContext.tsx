// src/State/RoleContext.tsx
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

export type GlobalRole = 'Default' | 'Realtor' | 'General Contractor' | 'Business Owner'

type Ctx = {
  role: GlobalRole
  setRole: (r: GlobalRole) => void
}

const RoleCtx = createContext<Ctx | null>(null)

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<GlobalRole>(() => {
    const v = localStorage.getItem('cap_role')
    return (v as GlobalRole) || 'Default'
  })
  useEffect(() => { localStorage.setItem('cap_role', role) }, [role])
  const value = useMemo(() => ({ role, setRole }), [role])
  return <RoleCtx.Provider value={value}>{children}</RoleCtx.Provider>
}

export function useGlobalRole() {
  const ctx = useContext(RoleCtx)
  if (!ctx) throw new Error('RoleProvider missing')
  return ctx
}
