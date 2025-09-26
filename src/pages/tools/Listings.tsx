import React from 'react'
import Shell from '../../layout/Shell'
import { useAppStore } from '../../State/appStore'

export default function ListingsPage() {
  const listings = useAppStore(s => s.listings)
  const update = useAppStore(s => s.updateListing)

  const expiringSoon = listings
    .filter(l => l.status === 'active')
    .sort((a,b) => a.expires.localeCompare(b.expires))

  return (
    <>
      <div className="p-6">
        <h1 className="text-xl font-semibold">All Listings</h1>
        <p className="text-sm text-gray-600">
          Expiring listings are shown first. Use the action menu per row to Renew or mark Not Renewing.
        </p>

        <div className="mt-4 rounded-2xl border bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left p-3">Address</th>
                <th className="text-left p-3">MLS</th>
                <th className="text-left p-3">Expires</th>
                <th className="text-left p-3">Status</th>
                <th className="text-right p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {expiringSoon.map(l => (
                <tr key={l.id} className="border-b last:border-0">
                  <td className="p-3">{l.address}</td>
                  <td className="p-3">{l.mls}</td>
                  <td className="p-3">{l.expires}</td>
                  <td className="p-3">{l.status}</td>
                  <td className="p-3 text-right">
                    <select
                      className="rounded border px-2 py-1"
                      defaultValue=""
                      onChange={(e)=>{
                        const v = e.target.value
                        if (v === 'renew')      update(l.id, { status:'active', expires: l.expires }); // noop example
                        if (v === 'notRenew')   update(l.id, { status:'not_renewing' });
                      }}>
                      <option value="" disabled>Update…</option>
                      <option value="renew">Renewed</option>
                      <option value="notRenew">Not Renewing</option>
                    </select>
                  </td>
                </tr>
              ))}
              {listings.filter(l=>l.status!=='active').map(l => (
                <tr key={l.id} className="opacity-60 border-b last:border-0">
                  <td className="p-3">{l.address}</td>
                  <td className="p-3">{l.mls}</td>
                  <td className="p-3">{l.expires}</td>
                  <td className="p-3">{l.status}</td>
                  <td className="p-3 text-right"></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
