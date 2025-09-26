// src/App.tsx
import React from 'react'
import { Outlet } from 'react-router-dom'
import Shell from './layout/Shell'

export default function App() {
  // App is the layout shell for all nested routes.
  // It must render <Outlet /> so child pages (like Home, Leads, Tools, etc.) can appear.
  return (
    <Shell>
      <Outlet />
    </Shell>
  )
}
