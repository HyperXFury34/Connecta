// src/components/Header.tsx
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { useAccountProfile } from '../State/AccountProfile'

function Dropdown({
  label,
  children,
  align = 'left',
}: {
  label: React.ReactNode
  children: React.ReactNode
  align?: 'left' | 'right'
}) {
  const [open, setOpen] = useState(false)
  const btnRef = useRef<HTMLButtonElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      const t = e.target as Node
      if (btnRef.current?.contains(t)) return
      if (menuRef.current?.contains(t)) return
      setOpen(false)
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onEsc)
    }
  }, [])

  return (
    <div className="relative">
      <button
        ref={btnRef}
        type="button"
        className="hover:underline"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
      >
        {label}
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          className={`absolute mt-2 rounded-lg border bg-white text-sm shadow z-50 min-w-[220px] ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {children}
        </div>
      )}
    </div>
  )
}

export default function Header() {
  const { user, logout } = useAuth()
  const { profile } = useAccountProfile()
  const isAuthed = !!user
  const publicProfileHref = `/p/${profile.slug || 'preview'}`

  return (
    <header className="h-14 border-b bg-white">
      <div className="mx-auto max-w-7xl h-full px-6 flex items-center justify-between">
        {/* Left: Logo + Brand */}
        <a href="/" className="flex items-center gap-2">
          <img src="/logo.png" alt="ConnectAPro" className="h-8 w-8" />
          <span className="font-semibold">ConnectAPro</span>
        </a>

        {/* Center: Primary nav (lean) */}
        <nav className="hidden sm:flex items-center gap-6 text-sm">
          

          
        </nav>

        {/* Right: Auth controls (Logout moved under Welcome) */}
        <div className="flex items-center gap-3">
          {!isAuthed ? (
            <>
              <a href="/login" className="text-sm rounded border px-3 py-1 hover:bg-gray-50">Log in</a>
              <a href="/register" className="text-sm rounded bg-gray-900 text-white px-3 py-1 hover:bg-black">Register</a>
            </>
          ) : (
            <Dropdown label={<>Welcome, <span className="font-medium">{user?.display_name || 'Member'}</span> ▾</>} align="right">
              <a href="/my-account" className="block px-4 py-2 hover:bg-gray-50" role="menuitem">Settings</a>
              <button
                className="w-full text-left px-4 py-2 hover:bg-gray-50"
                onClick={() => {
                  logout()
                  window.location.href = '/'
                }}
                role="menuitem"
              >
                Log out
              </button>
            </Dropdown>
          )}
        </div>
      </div>
    </header>
  )
}
