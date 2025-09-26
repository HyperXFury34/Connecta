import React, { useMemo, useState } from 'react'
//import Shell from '../../layout/Shell'
import { useAppStore } from '../../State/appStore'

export default function AdminListings() {
  
  const listings = useAppStore(s => s.listings)
  const update = useAppStore(s => s.updateListing)
  const realtorOnly = useMemo(()=> listings.filter(l => !l.fsbo), [listings])

  const [q, setQ] = useState('')
  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase()
    if (!n) return realtorOnly
    return realtorOnly.filter(l =>
      [l.address,l.city,l.state,l.zip,l.mls||''].join(' ').toLowerCase().includes(n)
    )
  }, [q, realtorOnly])

  return (
    <>
      <div className="p-6">
        <h1 className="text-xl font-semibold">Listings Admin</h1>
        <p className="text-sm text-gray-600">These MLS listings flow to your public landing pages later.</p>

        <div className="mt-3">
          <input className="rounded border px-3 py-2 text-sm w-96" placeholder="Search address, city/state/zip, MLS"
            value={q} onChange={e=>setQ(e.target.value)} />
        </div>

        <div className="mt-4 grid gap-3">
          {filtered.map(l => (
            <div key={l.id} className="rounded-2xl border bg-white p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-semibold">{l.address}</div>
                  <div className="text-xs text-gray-600">{l.city}, {l.state} {l.zip}</div>
                  {l.mls && <div className="text-xs text-gray-500">MLS: {l.mls}</div>}
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold">${l.price.toLocaleString()}</div>
                </div>
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                <label className="text-xs">Status
                  <select className="mt-1 w-full rounded border px-2 py-1 text-sm"
                          value={l.status||'active'}
                          onChange={e=>update(l.id,{status:e.target.value as any})}>
                    <option value="active">active</option>
                    <option value="expired">expired</option>
                    <option value="not_renewing">not_renewing</option>
                  </select>
                </label>
                <label className="text-xs">Expires
                  <input className="mt-1 w-full rounded border px-2 py-1 text-sm"
                         placeholder="YYYY-MM-DD"
                         value={l.expires||''}
                         onChange={e=>update(l.id,{expires:e.target.value})} />
                </label>
                <label className="text-xs">Price
                  <input className="mt-1 w-full rounded border px-2 py-1 text-sm" type="number"
                         value={l.price}
                         onChange={e=>update(l.id,{price:Number(e.target.value)||l.price})} />
                </label>
              </div>
            </div>
          ))}
          {filtered.length===0 && <div className="text-sm text-gray-500">No listings.</div>}
        </div>
      </div>
    </>
  )
}
