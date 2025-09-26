// src/auth/AuthContext.tsx
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

export type Role = 'BUSINESS' | 'PREMIUM' | 'ENTERPRISE' | 'BASIC'

export type User = {
  id: string
  email: string
  name: string
  role: Role
}

type AuthCtx = {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string, role: Role) => Promise<void>
  quickLogin: (userId: string) => void
  logout: () => void
  setRoleOverride: (role: Role | null) => void
  effectiveRole: Role | null
}

const AuthContext = createContext<AuthCtx | undefined>(undefined)

const LS_USER_KEY = 'cap_current_user_v1'
const LS_ROLE_OVERRIDE = 'cap_role_override_v1'
const LS_REGISTERED = 'cap_registered_users_v1'

// Demo seed users (password for all: pass123)
const SEED = [
  { id: 'u1', email: 'biz1@example.com', name: 'Biz One', role: 'BUSINESS' as Role, password: 'pass123' },
  { id: 'u2', email: 'biz2@example.com', name: 'Biz Two', role: 'BUSINESS' as Role, password: 'pass123' },
  { id: 'u3', email: 'prem1@example.com', name: 'Prem One', role: 'PREMIUM' as Role, password: 'pass123' },
  { id: 'u4', email: 'prem2@example.com', name: 'Prem Two', role: 'PREMIUM' as Role, password: 'pass123' },
  { id: 'u5', email: 'ent1@example.com', name: 'Ent One', role: 'ENTERPRISE' as Role, password: 'pass123' },
  { id: 'u6', email: 'ent2@example.com', name: 'Ent Two', role: 'ENTERPRISE' as Role, password: 'pass123' },
]

type Stored = { id: string; email: string; name: string; role: Role; password: string }

function loadRegistered(): Stored[] {
  try {
    const raw = localStorage.getItem(LS_REGISTERED)
    return raw ? (JSON.parse(raw) as Stored[]) : []
  } catch { return [] }
}
function saveRegistered(arr: Stored[]) {
  try { localStorage.setItem(LS_REGISTERED, JSON.stringify(arr)) } catch {}
}
function allUsers(): Stored[] {
  return [...SEED, ...loadRegistered()]
}
function findByEmail(email: string): Stored | undefined {
  return allUsers().find(u => u.email.toLowerCase() === email.toLowerCase())
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem(LS_USER_KEY)
      return raw ? (JSON.parse(raw) as User) : null
    } catch { return null }
  })

  const [roleOverride, setRoleOverrideState] = useState<Role | null>(() => {
    try {
      const raw = localStorage.getItem(LS_ROLE_OVERRIDE)
      return raw ? (JSON.parse(raw) as Role) : null
    } catch { return null }
  })

  useEffect(() => {
    try {
      user ? localStorage.setItem(LS_USER_KEY, JSON.stringify(user))
           : localStorage.removeItem(LS_USER_KEY)
    } catch {}
  }, [user])

  useEffect(() => {
    try {
      roleOverride
        ? localStorage.setItem(LS_ROLE_OVERRIDE, JSON.stringify(roleOverride))
        : localStorage.removeItem(LS_ROLE_OVERRIDE)
    } catch {}
  }, [roleOverride])

  const login = async (email: string, password: string) => {
    const match = findByEmail(email)
    if (!match || match.password !== password) {
      throw new Error('Invalid email or password.\nHint: demo users use "pass123".')
    }
    setUser({ id: match.id, email: match.email, name: match.name, role: match.role })
  }

  const register = async (name: string, email: string, password: string, role: Role) => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      throw new Error('All fields are required.')
    }
    if (findByEmail(email)) {
      throw new Error('That email is already in use.')
    }
    const id = `r_${Date.now().toString(36)}`
    const next = [...loadRegistered(), { id, email, name, role, password }]
    saveRegistered(next)
    // auto-login on register:
    setUser({ id, email, name, role })
  }

  const quickLogin = (userId: string) => {
    const match = allUsers().find(u => u.id === userId)
    if (!match) return
    setUser({ id: match.id, email: match.email, name: match.name, role: match.role })
  }

  const logout = () => {
    setUser(null)
    setRoleOverrideState(null)
  }

  const setRoleOverride = (role: Role | null) => {
    setRoleOverrideState(role)
  }

  const effectiveRole: Role | null = user ? (roleOverride ?? user.role) : null

  const value = useMemo(() => ({
    user,
    login,
    register,
    quickLogin,
    logout,
    setRoleOverride,
    effectiveRole,
  }), [user, effectiveRole])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
