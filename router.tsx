// src/router.tsx
import React from 'react'
import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Route,
} from 'react-router-dom'

import App from './App'
import Dashboard from './pages/Dashboard'
import MyAccount from './pages/MyAccount'
import CRM from './pages/CRM'
import PostJob from './pages/PostJob'
import PublicJobs from './pages/PublicJobs'
import MyJobs from './pages/MyJobs'
import Register from './pages/Register'
import Onboarding from './pages/Onboarding'
import PublicProfileRouter from './public/PublicProfileRouter'

import { useAuth } from './auth/AuthContext'

// Guard: sends unauthenticated users home with a toast
function Protected({ children }: { children: React.ReactElement }) {
  const { user } = useAuth()
  if (!user) {
    sessionStorage.setItem('cap_notice', 'Please log in on the home page to continue.')
    return <Navigate to="/" replace />
  }
  return children
}

// Guard by role if needed
function RoleProtected({
  children,
  allow,
}: {
  children: React.ReactElement
  allow: Array<'BUSINESS' | 'PREMIUM' | 'ENTERPRISE' | 'BASIC'>
}) {
  const { effectiveRole } = useAuth()
  if (!effectiveRole || !allow.includes(effectiveRole)) {
    sessionStorage.setItem('cap_notice', 'Please log in on the home page to continue.')
    return <Navigate to="/" replace />
  }
  return children
}

export const appRouter = createBrowserRouter(
  createRoutesFromElements(
    <>
      {/* Public */}
      <Route path="/" element={<App />} />
      <Route path="/register" element={<Register />} />
      <Route path="/p/:slug" element={<PublicProfileRouter />} />
      <Route path="/public-jobs" element={<PublicJobs />} />

      {/* Member-only */}
      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/dashboard/account" element={<Protected><MyAccount /></Protected>} />
      <Route path="/crm" element={<Protected><CRM /></Protected>} />
      <Route path="/post-job" element={<Protected><PostJob /></Protected>} />
      <Route path="/my/jobs" element={<Protected><MyJobs /></Protected>} />
      <Route path="/onboarding" element={<Protected><Onboarding /></Protected>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </>
  )
)
