// src/auth/roles.ts

export type Role = 'VISITOR' | 'BASIC' | 'BUSINESS' | 'PREMIUM' | 'ENTERPRISE'

type Capability =
  | 'hasProProfile'            // generic "pro" — can access dashboard + pro-only areas
  | 'canViewPublicJobBoard'    // view the public jobs board
  | 'canViewBusinessDashboard' // (optional granular cap) also true for all pro roles

const roleCaps: Record<Role, Record<Capability, boolean>> = {
  VISITOR: {
    hasProProfile: false,
    canViewPublicJobBoard: false,
    canViewBusinessDashboard: false,
  },
  BASIC: {
    hasProProfile: false,
    canViewPublicJobBoard: false,
    canViewBusinessDashboard: false,
  },
  BUSINESS: {
    hasProProfile: true,
    canViewPublicJobBoard: true,
    canViewBusinessDashboard: true,
  },
  PREMIUM: {
    hasProProfile: true,
    canViewPublicJobBoard: true,
    canViewBusinessDashboard: true,
  },
  ENTERPRISE: {
    hasProProfile: true,
    canViewPublicJobBoard: true,
    canViewBusinessDashboard: true,
  },
}

export function can(role: Role, capability: Capability): boolean {
  return !!roleCaps[role]?.[capability]
}
