import React, { useMemo, useState } from 'react'
import Shell from '../../layout/Shell'
import { useAppStore } from '../../State/appStore'

function useSearch(listings: ReturnType<typeof useAppStore>['listings'], fsboOnly:boolean) {
  return (q: string) => {
    const needle = q.trim().toLowerCase()
    let base = listings.filter(l => !!l)
    base = base.filter(l => fsboOnly ? l.fsbo : !l.fsbo)
    if (!needle) return base
    return base.filter(l =>
      [l.address, l.city, l.state, l.zip].join(' ').toLowerCase().includes(needle)
    )
  }
}

export default function HomesNearYou() {
  const listings = useAppStore(s => s.listings)
  const favIds = useAppStore(s => s.favoriteListingIds)
  const toggleFav = useAppStore(s => s.toggleFavoriteListing)

  const [q, setQ] = useState('')
  const [onlyFavs, setOnlyFavs] = useState(false)
  const search = useSearch(listings, false)
  const results = useMemo(() => {
    const base = search(q)
    return onlyFavs ? base.filter(l => favIds.includes(l.id)) : base
  }, [q, onlyFavs, favIds, listings])

  const [activeId, setActiveId] = useState<string | null>(results[0]?.id ?? null)
  const active = results.find(l => l.id === activeId) || results[0]

  return (
    <Shell>
      <div className="p-6">
        <h1 className="text-xl font-semibold">Homes for Sale Near You</h1>

        <div className="mt-3 flex items-center gap-3">
          <input
            className="w-full sm:w-96 rounded border px-3 py-2 text-sm"
            placeholder="Search by city, state, or zip"
            value={q}
            onChange={(e)=>setQ(e.target.value)}
          />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={onlyFavs} onChange={(e)=>setOnlyFavs(e.target.checked)} />
            Show favorites only
          </label>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {/* results list */}
          <div className="lg:col-span-1 rounded-2xl border bg-white overflow-hidden">
            <ul className="max-h-[70vh] overflow-y-auto divide-y">
              {results.map(l => {
                const fav = favIds.includes(l.id)
                return (
                  <li key={l.id} className="p-3 flex items-start gap-3 hover:bg-gray-50">
                    <button
                      className={`mt-1 text-xl leading-none ${fav ? 'text-red-500' : 'text-gray-400 hover:text-gray-600'}`}
                      onClick={()=>toggleFav(l.id)}
                      title={fav ? 'Remove favorite' : 'Save to favorites'}
                    >♥</button>
                    <button className="text-left min-w-0" onClick={()=>setActiveId(l.id)}>
                      <div className="font-medium truncate">{l.address}</div>
                      <div className="text-xs text-gray-600 truncate">{l.city}, {l.state} {l.zip}</div>
                      <div className="text-xs text-gray-600 mt-0.5">{l.beds} bd • {l.baths} ba • {l.sqft.toLocaleString()} sqft</div>
                      <div className="text-sm font-semibold">${l.price.toLocaleString()}</div>
                    </button>
                  </li>
                )
              })}
              {results.length === 0 && <li className="p-3 text-sm text-gray-500">No results.</li>}
            </ul>
          </div>

          {/* details */}
          <div className="lg:col-span-2 rounded-2xl border bg-white p-4">
            {active ? (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-semibold">{active.address}</h2>
                    <div className="text-sm text-gray-600">{active.city}, {active.state} {active.zip}</div>
                  </div>
                  <button
                    className={`text-2xl leading-none ${favIds.includes(active.id) ? 'text-red-500' : 'text-gray-300 hover:text-gray-600'}`}
                    onClick={()=>toggleFav(active.id)}
                    title={favIds.includes(active.id) ? 'Remove favorite' : 'Save to favorites'}
                  >♥</button>
                </div>
                <div className="text-sm">{active.beds} bd • {active.baths} ba • {active.sqft.toLocaleString()} sqft</div>
                <div className="text-xl font-bold">${active.price.toLocaleString()}</div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {active.photos.map((src,i)=>(<img key={i} src={src} alt="" className="w-full h-40 object-cover rounded-lg border" />))}
                </div>
                {active.mls && <div className="text-xs text-gray-500">MLS: {active.mls}</div>}
                <p className="text-sm text-gray-700">
                  Lovely home in a great neighborhood. (Mock data) Add property description and disclosures here.
                </p>
              </div>
            ) : (
              <div className="text-sm text-gray-500">Select a listing from the left.</div>
            )}
          </div>
        </div>
      </div>
    </Shell>
  )
}
