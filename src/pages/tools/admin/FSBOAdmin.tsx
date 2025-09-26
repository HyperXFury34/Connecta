import React, { useState } from 'react'
import { useAppStore } from '../../../State/appStore'

export default function FSBOAdmin() {
  const items = useAppStore(s => s.fsboListings)
  const upsert = useAppStore(s => s.upsertListing)
  const remove = useAppStore(s => s.removeListing)

  const [draft, setDraft] = useState({ address:'', city:'', state:'', zip:'', price:0, beds:0, baths:0, sqft:0, photos:[] as string[] })

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold">FSBO Admin</h1>
      <p className="text-sm text-gray-600">This content powers your FSBO modules.</p>

      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border p-4">
          <h2 className="font-semibold text-sm">Add / Edit</h2>
          <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
            <input className="border rounded px-2 py-1 col-span-2" placeholder="Address" value={draft.address} onChange={e=>setDraft({...draft,address:e.target.value})}/>
            <input className="border rounded px-2 py-1" placeholder="City" value={draft.city} onChange={e=>setDraft({...draft,city:e.target.value})}/>
            <input className="border rounded px-2 py-1" placeholder="State" value={draft.state} onChange={e=>setDraft({...draft,state:e.target.value})}/>
            <input className="border rounded px-2 py-1" placeholder="ZIP" value={draft.zip} onChange={e=>setDraft({...draft,zip:e.target.value})}/>
            <input className="border rounded px-2 py-1" placeholder="Price" type="number" value={draft.price} onChange={e=>setDraft({...draft,price:Number(e.target.value)})}/>
            <input className="border rounded px-2 py-1" placeholder="Beds" type="number" value={draft.beds} onChange={e=>setDraft({...draft,beds:Number(e.target.value)})}/>
            <input className="border rounded px-2 py-1" placeholder="Baths" type="number" value={draft.baths} onChange={e=>setDraft({...draft,baths:Number(e.target.value)})}/>
            <input className="border rounded px-2 py-1" placeholder="Sqft" type="number" value={draft.sqft} onChange={e=>setDraft({...draft,sqft:Number(e.target.value)})}/>
          </div>
          <div className="mt-3 flex gap-2">
            <button className="rounded bg-gray-900 text-white px-3 py-1.5 text-sm" onClick={()=>{ upsert({ kind:'fsbo', ...draft }); setDraft({ address:'', city:'', state:'', zip:'', price:0, beds:0, baths:0, sqft:0, photos:[] }) }}>Save</button>
            <button className="rounded border px-3 py-1.5 text-sm" onClick={()=>setDraft({ address:'', city:'', state:'', zip:'', price:0, beds:0, baths:0, sqft:0, photos:[] })}>Clear</button>
          </div>
        </div>

        <div className="rounded-2xl border p-4">
          <h2 className="font-semibold text-sm">Existing</h2>
          <ul className="mt-2 divide-y">
            {items.map(l=>(
              <li key={l.id} className="py-2 flex items-center justify-between">
                <div className="min-w-0">
                  <div className="font-medium text-sm truncate">{l.address} — ${l.price.toLocaleString()}</div>
                  <div className="text-xs text-gray-600">{l.city}, {l.state} {l.zip} • FSBO</div>
                </div>
                <button className="text-xs rounded border px-2 py-1 hover:bg-gray-50" onClick={()=>remove(l.id)}>Delete</button>
              </li>
            ))}
            {items.length===0 && <li className="py-2 text-sm text-gray-500">No FSBO listings yet.</li>}
          </ul>
        </div>
      </div>
    </div>
  )
}
