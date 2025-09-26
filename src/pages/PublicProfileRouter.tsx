import React from 'react'
import { useParams, Navigate } from 'react-router-dom'
import { useAppStore } from '../State/appStore'

/**
 * If current user's profile has redirectToWebsite=true and websiteUrl set,
 * send visitors there. Otherwise render the chosen profile template (mock).
 */
export default function PublicProfileRouter() {
  const { slug } = useParams()
  const user = useAppStore(s => s.currentUser)

  if (user.profile.redirectToWebsite && user.profile.websiteUrl) {
    // External redirect
    window.location.href = user.profile.websiteUrl
    return null
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold">Public Profile: {slug}</h1>
      <p className="text-gray-600 mt-1">Template: <strong>{user.profile.profileTemplate}</strong></p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border p-4">
          <h2 className="font-semibold">About {user.name}</h2>
          <p className="text-sm text-gray-600 mt-1">Role visibility: {user.profile.rolesEnabled.join(' • ')}</p>
        </div>
        <div className="rounded-2xl border p-4">
          <h2 className="font-semibold">Featured Listings</h2>
          <p className="text-sm text-gray-500">Coming soon (uses Admin content).</p>
        </div>
      </div>
    </div>
  )
}
