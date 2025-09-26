// src/layout/Shell.tsx
import { useEffect, useMemo, useState } from 'react'
import { useLocation, matchPath } from 'react-router-dom'
import Header from '../components/Header'
import AuthModal from '../components/AuthModal'
import { useAuth } from '../auth/AuthContext'
import SidebarNav from '../components/SidebarNav'

export default function Shell({ children }: { children: React.ReactNode }) {
  const { pathname, search } = useLocation()
  const { user } = useAuth()

  const [authMode, setAuthMode] = useState<null | 'login' | 'register'>(null)
  const [notice, setNotice] = useState<string | null>(null)

  // Show sidebar for all logged-in pages EXCEPT public landing templates (/p/*)
  const showSidebar = useMemo(() => {
    if (!user) return false
    // exclude public profile routes only
    const isPublic = matchPath({ path: '/p/*' }, pathname)
    return !isPublic
  }, [user, pathname])

  // Handle ?auth=login|register (only when logged out)
  useEffect(() => {
    if (user) {
      setAuthMode(null)
      return
    }
    const params = new URLSearchParams(search)
    const v = params.get('auth')
    setAuthMode(v === 'login' || v === 'register' ? v : null)
  }, [search, user])

  const closeModal = () => {
    const url = new URL(window.location.href)
    url.searchParams.delete('auth')
    window.history.replaceState({}, '', url.toString())
    setAuthMode(null)
  }

  // One-shot notice from sessionStorage (set by route guards)
  useEffect(() => {
    const msg = sessionStorage.getItem('cap_notice')
    if (msg) {
      setNotice(msg)
      sessionStorage.removeItem('cap_notice')
      const t = setTimeout(() => setNotice(null), 5000)
      return () => clearTimeout(t)
    }
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Header />
      <div className="flex">
        {/* Sticky, own-scroll sidebar lives inside SidebarNav */}
        {showSidebar && <SidebarNav />}
        <main className="flex-1">{children}</main>
      </div>

      {authMode && <AuthModal mode={authMode} onClose={closeModal} />}

      {/* 5s toast for notices */}
      {notice && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60]">
          <div className="rounded-lg bg-black text-white px-4 py-2 shadow-lg">
            {notice}
          </div>
        </div>
      )}
    </div>
  )
}
