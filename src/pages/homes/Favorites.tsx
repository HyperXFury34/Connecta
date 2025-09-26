import React from 'react'
import { useAppStore } from '../../State/appStore'

export default function Favorites() {
  const favIds = useAppStore(s => s.favorites)
  const all = useAppStore(s => [...s.listings, ...s.fsboListings])
  const toggle = useAppStore(s => s.toggleFavorite)
  const favs = all.filter(l => favIds.includes(l.id))

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold">Saved Listings</h1>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {favs.map(l=>(
          <li key={l.id} className="rounded-2xl border overflow-hidden">
            <img src={l.photos[0]} alt="" className="w-full h-40 object-cover" />
            <div className="p-3">
              <div className="font-medium">{l.address}</div>
              <div className="text-xs text-gray-600">{l.city}, {l.state} {l.zip}</div>
              <div className="text-xs text-gray-500">${l.price.toLocaleString()} • {l.beds}bd {l.baths}ba</div>
              <div className="mt-2">
                <button className="text-sm rounded border px-2 py-1 hover:bg-gray-50" onClick={()=>toggle(l.id)}>Remove</button>
              </div>
            </div>
          </li>
        ))}
        {favs.length===0 && <div className="text-sm text-gray-500">No favorites yet.</div>}
      </ul>
    </div>
  )
}
