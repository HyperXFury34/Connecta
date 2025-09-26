import React from 'react'
import Shell from '../../layout/Shell'
import { useAppStore } from '../../State/appStore'

export default function SocialMarketing() {
  const user = useAppStore(s => s.currentUser)

  // TODO: Facebook Graph API / LinkedIn Marketing Dev Platform
  // const fbToken = process.env.FB_TOKEN  // <- commented out; we’ll wire later
  // const liToken = process.env.LI_TOKEN

  return (
    <>
      <div className="p-6">
        <h1 className="text-xl font-semibold">Social Marketing</h1>
        <p className="text-sm text-gray-600">
          This page shows mock data from your connected accounts. API calls are commented out for now.
        </p>

        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border bg-white p-4">
            <h3 className="font-semibold">Facebook</h3>
            <p className="text-sm text-gray-600">
              Connected: {user.socials.facebook ? 'Yes' : 'No'} (mock)
            </p>
            <ul className="mt-2 text-sm list-disc pl-5">
              <li>Last 7d reach: 12,430</li>
              <li>Top post CTR: 3.2%</li>
              <li>Followers: 2,018</li>
            </ul>
          </section>

          <section className="rounded-2xl border bg-white p-4">
            <h3 className="font-semibold">LinkedIn</h3>
            <p className="text-sm text-gray-600">
              Connected: {user.socials.linkedin ? 'Yes' : 'No'} (mock)
            </p>
            <ul className="mt-2 text-sm list-disc pl-5">
              <li>Last 7d impressions: 4,110</li>
              <li>Top article: “Local Market Update”</li>
              <li>Connections: 1,126</li>
            </ul>
          </section>
        </div>
      </div>
    </>
  )
}
