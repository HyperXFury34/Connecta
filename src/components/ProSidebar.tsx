// src/components/ProSidebar.tsx
import { useState } from 'react'

export default function ProSidebar({
  collapsed,
  setCollapsed,
}: {
  collapsed: boolean
  setCollapsed: (v: boolean) => void
}) {
  const [openMain, setOpenMain] = useState(true)
  const [openBiz, setOpenBiz] = useState(true)

  return (
    // IMPORTANT:
    // - sticky top-14 keeps it under the header (header is h-14)
    // - h-[calc(100vh-56px)] keeps the sidebar height within viewport
    // - overflow-y-auto ensures the menu scrolls (not the page)
    // - shrink-0 so it respects the grid column width
    <aside
      className="shrink-0 border-r bg-white h-[calc(100vh-56px)] sticky top-14 overflow-y-auto"
      aria-label="Sidebar"
    >
      {/* Brand + collapse button */}
      <div className="h-14 px-3 flex items-center gap-3 border-b">
        <img src="/logo.png" alt="ConnectAPro logo" className="h-7 w-7" />
        {!collapsed && <span className="font-semibold">ConnectAPro</span>}
        <button
          className="ml-auto h-7 w-7 grid place-items-center rounded hover:bg-gray-100"
          title={collapsed ? 'Expand menu' : 'Collapse menu'}
          onClick={() => setCollapsed(!collapsed)}
          aria-expanded={!collapsed}
          aria-controls="pro-sidebar-nav"
        >
          {/* Chevron left; rotates when collapsed */}
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="currentColor"
            style={{ transform: collapsed ? 'rotate(180deg)' : 'none', transition: 'transform 200ms ease' }}
          >
            <path d="M15.41 16.59 10.83 12l4.58-4.59L14 6l-6 6 6 6z" />
          </svg>
        </button>
      </div>

      {/* Nav */}
      <nav id="pro-sidebar-nav" className="p-2 text-sm">
        {/* Main */}
        <button
          className="w-full flex items-center gap-2 px-2 py-2 rounded hover:bg-gray-100 font-medium"
          onClick={() => setOpenMain(!openMain)}
          aria-expanded={openMain}
        >
          <span className="h-2 w-2 rounded-full bg-blue-600" />
          {!collapsed && <span>Main</span>}
          {!collapsed && <span className="ml-auto">{openMain ? '▾' : '▸'}</span>}
        </button>
        {openMain && !collapsed && (
          <ul className="ml-6 mt-1 space-y-1">
            <li><a href="/dashboard" className="block px-2 py-1 rounded hover:bg-gray-100">Home</a></li>
            <li><a href="/dashboard/history" className="block px-2 py-1 rounded hover:bg-gray-100">My Project History</a></li>
            <li><a href="/dashboard/account" className="block px-2 py-1 rounded hover:bg-gray-100">My Account</a></li>
            <li><a href="/public-jobs" className="block px-2 py-1 rounded hover:bg-gray-100">Job Board</a></li>
          </ul>
        )}

        {/* Business Management */}
        <button
          className="mt-2 w-full flex items-center gap-2 px-2 py-2 rounded hover:bg-gray-100 font-medium"
          onClick={() => setOpenBiz(!openBiz)}
          aria-expanded={openBiz}
        >
          <span className="h-2 w-2 rounded-full bg-emerald-600" />
          {!collapsed && <span>Business Management</span>}
          {!collapsed && <span className="ml-auto">{openBiz ? '▾' : '▸'}</span>}
        </button>
        {openBiz && !collapsed && (
          <ul className="ml-6 mt-1 space-y-1">
            <li><a href="/dashboard/projects" className="block px-2 py-1 rounded hover:bg-gray-100">Active Projects</a></li>
            <li><a href="/dashboard/invoicing" className="block px-2 py-1 rounded hover:bg-gray-100">Invoicing</a></li>
            <li><a href="/dashboard/scheduling" className="block px-2 py-1 rounded hover:bg-gray-100">Scheduling</a></li>
            <li><a href="/dashboard/time" className="block px-2 py-1 rounded hover:bg-gray-100">Time Tracking</a></li>
            <li><a href="/dashboard/comms" className="block px-2 py-1 rounded hover:bg-gray-100">Communications</a></li>
            <li><a href="/dashboard/leads" className="block px-2 py-1 rounded hover:bg-gray-100">Lead Management</a></li>
            <li><a href="/dashboard/ratings" className="block px-2 py-1 rounded hover:bg-gray-100">My Ratings</a></li>
            <li><a href="/dashboard/metrics" className="block px-2 py-1 rounded hover:bg-gray-100">Metrics</a></li>
          </ul>
        )}
      </nav>
    </aside>
  )
}
