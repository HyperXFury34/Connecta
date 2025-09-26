import React, { useMemo, useState } from 'react'
import { useAppStore } from '../../State/appStore'

export default function FsboNearYou() {
  const all = useAppStore(s => s.fsboListings)
  const favorites = useAppStore(s => s.favorites)
  const toggleFav = useAppStore(s => s.toggleFavorite)

  const [q, setQ] = useState('')
  const [onlyFav, setOnlyFav] = useState(false)
  const [selId, setSelId] = useState<string | null>(all[0]?.id ?? null)

  const results = useMemo(()=>{
    const needle = q.trim().toLowerCase()
    let r = all.filter(l =>
      [l.address,l.city,l.state,l.zip].join(' ').toLowerCase().includes(needle)
    )
    if (onlyFav) r = r.filter(l => favorites.includes(l.id))
    return r
  },[all,q,onlyFav,favorites])

  const selected = results.find(l => l.id===selId) || results[0] || null

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold">For Sale By Owner Homes Near You</h1>
      <div className="mt-3 flex items-center gap-2">
        <input
          className="w-full max-w-md rounded border px-3 py-2 text-sm"
          placeholder="City, State or ZIP"
          value={q}
          onChange={e=>setQ(e.target.value)}
        />
        <label className="text-sm flex items-center gap-1">
          <input type="checkbox" checked={onlyFav} onChange={e=>setOnlyFav(e.target.checked)} />
          Show favorites only
        </label>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_2fr]">
        {/* Left: results list */}
        <div className="rounded-2xl border bg-white overflow-hidden">
          <ul className="divide-y max-h-[70vh] overflow-y-auto">
            {results.map(l => (
              <li key={l.id} className="p-3 flex items-start gap-3 hover:bg-gray-50">
                <button onClick={()=>setSelId(l.id)} className="min-w-0 text-left flex-1">
                  <div className="font-medium truncate">{l.address}</div>
                  <div className="text-xs text-gray-600">{l.city}, {l.state} {l.zip}</div>
                  <div className="text-xs text-gray-500">${l.price.toLocaleString()} • {l.beds}bd {l.baths}ba • {l.sqft.toLocaleString()} sqft</div>
                </button>
                <button
                  title="Save to favorites"
                  onClick={()=>toggleFav(l.id)}
                  className={`text-lg leading-none ${favorites.includes(l.id)?'text-rose-600':'text-gray-400'} hover:scale-110 transition`}
                >♥</button>
              </li>
            ))}
            {results.length===0 && <li className="p-4 text-sm text-gray-500">No results.</li>}
          </ul>
        </div>

        {/* Right: detail */}
        <div className="rounded-2xl border bg-white p-4">
          {!selected ? <div className="text-sm text-gray-500">Select a listing</div> : (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">{selected.address}</h2>
                  <div className="text-sm text-gray-600">{selected.city}, {selected.state} {selected.zip}</div>
                  <div className="text-sm mt-1">${selected.price.toLocaleString()} • {selected.beds}bd {selected.baths}ba • {selected.sqft.toLocaleString()} sqft</div>
                  <div className="text-xs text-gray-500 mt-1">FSBO</div>
                </div>
                <button
                  title="Save to favorites"
                  onClick={()=>toggleFav(selected.id)}
                  className={`text-2xl leading-none ${favorites.includes(selected.id)?'text-rose-600':'text-gray-300'} hover:scale-110 transition`}
                >♥</button>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {selected.photos.map((src,i)=><img key={i} src={src} alt="" className="rounded-xl border" />)}
              </div>
              {selected.description && <p className="mt-3 text-sm text-gray-700">{selected.description}</p>}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
