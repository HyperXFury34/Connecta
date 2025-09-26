// src/State/FeatureFlags.tsx
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import type { Role } from '../auth/roles'

/** ---- Flags ---- */
export type FlagKey =
  // Business tiles
  | 'alerts'
  | 'currentProjects'
  | 'trendingJobs'
  | 'insightsCore'
  | 'insightsFinance'
  | 'insightsOps'
  | 'kpis'
  | 'pipeline'
  | 'comms'
  // Premium/Enterprise extras
  | 'p_topBarKPIs'
  | 'leadsNew'
  | 'leadFunnel'
  | 'responseTime'
  | 'hotLeads'
  | 'listings'
  | 'expirations'
  | 'calendar'
  | 'priceAlerts'
  | 'clientLog'
  | 'buyerSellerBoard'
  | 'nurture'
  | 'clientSatisfaction'
  | 'commissionForecast'
  | 'closedTx'
  | 'expenses'
  | 'txDeadlines'
  | 'trafficAnalytics'
  | 'socialPerf'
  | 'emailPerf'
  | 'reviews'

export type Flags = Record<FlagKey, boolean>

type FeatureFlagsCtx = {
  flags: Flags
  setFlag: (key: FlagKey, on: boolean) => void
  resetToRoleDefaults: () => void
}

const FeatureFlagsContext = createContext<FeatureFlagsCtx | undefined>(undefined)

const ALL_KEYS: FlagKey[] = [
  // business
  'alerts','currentProjects','trendingJobs',
  'insightsCore','insightsFinance','insightsOps',
  'kpis','pipeline','comms',
  // premium+
  'p_topBarKPIs',
  'leadsNew','leadFunnel','responseTime','hotLeads',
  'listings','expirations','calendar','priceAlerts',
  'clientLog','buyerSellerBoard','nurture','clientSatisfaction',
  'commissionForecast','closedTx','expenses','txDeadlines',
  'trafficAnalytics','socialPerf','emailPerf','reviews',
]

function emptyFlags(): Flags {
  return Object.fromEntries(ALL_KEYS.map(k => [k, false])) as Flags
}

function roleDefaults(role: Role | undefined): Flags {
  const f = emptyFlags()

  // Business-level tiles ON for any pro role
  const turnOnBusiness = () => {
    f.alerts = true
    f.currentProjects = true
    f.trendingJobs = true
    f.insightsCore = true
    f.insightsFinance = true
    f.insightsOps = true
    f.kpis = true
    f.pipeline = true
    f.comms = true
  }

  // Premium/Enterprise extra tiles
  const turnOnPremium = () => {
    f.p_topBarKPIs = true
    f.leadsNew = true
    f.leadFunnel = true
    f.responseTime = true
    f.hotLeads = true
    f.listings = true
    f.expirations = true
    f.calendar = true
    f.priceAlerts = true
    f.clientLog = true
    f.buyerSellerBoard = true
    f.nurture = true
    f.clientSatisfaction = true
    f.commissionForecast = true
    f.closedTx = true
    f.expenses = true
    f.txDeadlines = true
    f.trafficAnalytics = true
    f.socialPerf = true
    f.emailPerf = true
    f.reviews = true
  }

  if (role === 'BUSINESS') {
    turnOnBusiness()
  } else if (role === 'PREMIUM' || role === 'ENTERPRISE') {
    turnOnBusiness()
    turnOnPremium()
  }
  // BASIC/anon => all off
  return f
}

const storageKey = (role: Role | undefined) => `cap_flags_${role ?? 'anon'}`

export function FeatureFlagsProvider({ children }: { children: React.ReactNode }) {
  const { user, effectiveRole } = useAuth()
  const role = effectiveRole ?? user?.role
  const firstLoad = useRef(true)

  const [flags, setFlags] = useState<Flags>(() => {
    const defaults = roleDefaults(role as Role | undefined)
    try {
      const saved = localStorage.getItem(storageKey(role as Role | undefined))
      return saved ? { ...defaults, ...JSON.parse(saved) } : defaults
    } catch { return defaults }
  })

  // When role changes, load that role’s saved flags (or defaults)
  useEffect(() => {
    const defaults = roleDefaults(role as Role | undefined)
    let next = defaults
    try {
      const saved = localStorage.getItem(storageKey(role as Role | undefined))
      if (saved) next = { ...defaults, ...JSON.parse(saved) }
    } catch {}
    setFlags(next)
    firstLoad.current = false
  }, [role])

  // Persist per-role
  useEffect(() => {
    if (firstLoad.current) return
    try {
      localStorage.setItem(storageKey(role as Role | undefined), JSON.stringify(flags))
    } catch {}
  }, [flags, role])

  const value: FeatureFlagsCtx = useMemo(() => ({
    flags,
    setFlag: (key, on) => setFlags(prev => ({ ...prev, [key]: on })),
    resetToRoleDefaults: () => setFlags(roleDefaults(role as Role | undefined)),
  }), [flags, role])

  return (
    <FeatureFlagsContext.Provider value={value}>
      {children}
    </FeatureFlagsContext.Provider>
  )
}

export function useFeatureFlags() {
  const ctx = useContext(FeatureFlagsContext)
  if (!ctx) throw new Error('useFeatureFlags must be used within FeatureFlagsProvider')
  return ctx
}
