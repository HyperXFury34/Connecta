// src/pages/tools/admin/ListingsAdmin.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
//import Shell from "../../../layout/Shell";
import { useAppStore } from "../../../State/appStore";

type Photo = { url: string };

export default function ListingsAdmin() {
  const { listings, updateListing } = useAppStore();
  const [selectedId, setSelectedId] = useState<string | null>(listings[0]?.id ?? null);

  // Sort by city (alpha)
  const sorted = useMemo(
    () => [...listings].sort((a, b) => a.city.localeCompare(b.city) || a.address.localeCompare(b.address)),
    [listings]
  );

  // Unique city list (alpha)
  const cities = useMemo(
    () => Array.from(new Set(sorted.map(l => l.city))).sort((a, b) => a.localeCompare(b)),
    [sorted]
  );

  // Horizontal scroller with card refs to jump to first listing in city
  const rowRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [qCity, setQCity] = useState("");

  const filteredCities = useMemo(() => {
    const n = qCity.trim().toLowerCase();
    if (!n) return cities;
    return cities.filter(c => c.toLowerCase().includes(n));
  }, [cities, qCity]);

  const jumpToCity = (city: string) => {
    // find first listing in city
    const first = sorted.find(l => l.city === city);
    if (first && cardRefs.current[first.id]) {
      cardRefs.current[first.id]?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
      setSelectedId(first.id);
      return;
    }
    // next available city fallback
    const idx = cities.indexOf(city);
    for (let i = idx + 1; i < cities.length; i++) {
      const nextCity = cities[i];
      const next = sorted.find(l => l.city === nextCity);
      if (next && cardRefs.current[next.id]) {
        cardRefs.current[next.id]?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
        setSelectedId(next.id);
        return;
      }
    }
  };

  // Selected listing draft
  const selected = sorted.find(l => l.id === selectedId) || null;
  const [draft, setDraft] = useState<any>(selected ? { ...selected } : null);
  useEffect(() => { setDraft(selected ? { ...selected } : null); }, [selectedId, listings.length]);

  // photos (max 20), index 0 is main if mainPhotoIndex undefined
  const addPhoto = (file?: File) => {
    if (!draft) return;
    if (!file) return;
    const url = URL.createObjectURL(file);
    const photos: Photo[] = [...(draft.photos || [])];
    if (photos.length >= 20) { alert("Max 20 photos"); return; }
    photos.push({ url });
    setDraft({ ...draft, photos });
    if (typeof draft.mainPhotoIndex !== "number") {
      setDraft((d: any) => ({ ...d, mainPhotoIndex: 0 }));
    }
  };
  const setMain = (idx: number) => {
    if (!draft) return;
    if (!draft.photos?.[idx]) return;
    setDraft({ ...draft, mainPhotoIndex: idx });
  };
  const removePhoto = (idx: number) => {
    if (!draft) return;
    const photos = (draft.photos || []).filter((_: any, i: number) => i !== idx);
    let main = draft.mainPhotoIndex ?? 0;
    if (idx === main) main = 0;
    if (main >= photos.length) main = photos.length ? photos.length - 1 : 0;
    setDraft({ ...draft, photos, mainPhotoIndex: photos.length ? main : undefined });
  };

  const save = () => {
    if (!draft) return;
    updateListing(draft.id, { ...draft });
    alert("Saved.");
  };

  const createBlank = () => {
    alert("Use the ‘Listings’ section of the Tools menu to add new via future flow. For now edit existing.");
  };

  return (
    <>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Listings Admin</h1>
          <button className="rounded border px-3 py-1.5 text-sm hover:bg-gray-50" onClick={createBlank}>
            + New Listing (coming soon)
          </button>
        </div>

        {/* Row 1: Left = horizontal listing rail (cards) / Right = city filter */}
        <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
          {/* Left: rail */}
          <div className="rounded-2xl border bg-white p-3">
            <div ref={rowRef} className="flex gap-3 overflow-x-auto pb-2">
              {sorted.map((l) => {
                const active = selectedId === l.id;
                return (
                  <div
                    key={l.id}
                    ref={(el) => (cardRefs.current[l.id] = el)}
                    className={[
                      "min-w-[260px] rounded-xl border p-3 cursor-pointer",
                      active ? "ring-2 ring-gray-900" : "hover:bg-gray-50",
                    ].join(" ")}
                    onClick={() => setSelectedId(l.id)}
                    title={`${l.address}, ${l.city}`}
                  >
                    <div className="h-28 w-full rounded-lg bg-gray-100 overflow-hidden">
                      {l.photos?.length ? (
                        <img
                          src={l.photos[l.mainPhotoIndex ?? 0]?.url}
                          className="h-full w-full object-cover"
                          alt="main"
                        />
                      ) : (
                        <div className="grid place-items-center h-full text-xs text-gray-500">No photo</div>
                      )}
                    </div>
                    <div className="mt-2 text-sm font-medium truncate">{l.address}</div>
                    <div className="text-xs text-gray-600 truncate">{l.city}, {l.state} {l.zip}</div>
                    <div className="text-[11px] text-gray-500">{l.mls || (l.fsbo ? 'FSBO' : '')}</div>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 text-xs text-gray-500">Showing {sorted.length} total • sorted by city A→Z</div>
          </div>

          {/* Right: City filter panel */}
          <div className="rounded-2xl border bg-white p-3">
            <div className="text-sm font-medium mb-2">Jump to City</div>
            <input
              className="w-full rounded border px-3 py-2 text-sm"
              placeholder="Search city…"
              value={qCity}
              onChange={(e) => setQCity(e.target.value)}
            />
            <ul className="mt-3 max-h-64 overflow-y-auto divide-y">
              {filteredCities.slice(0, 100).map((c) => (
                <li key={c}>
                  <button
                    type="button"
                    className="w-full text-left px-2 py-2 text-sm hover:bg-gray-50"
                    onClick={() => jumpToCity(c)}
                  >
                    {c}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Row 2: Add/Edit panel (syncs to store & Listings page) */}
        <div className="rounded-2xl border bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Add / Edit Listing</h2>
            {draft && (
              <button className="rounded bg-gray-900 text-white px-4 py-2 text-sm hover:bg-black" onClick={save}>
                Save
              </button>
            )}
          </div>

          {!draft && <p className="mt-3 text-sm text-gray-600">Select a card above to edit.</p>}

          {draft && (
            <div className="mt-4 grid gap-6">
              {/* Basic */}
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="FSBO">
                  <select
                    className="w-full rounded border px-3 py-2"
                    value={draft.fsbo ? 'yes' : 'no'}
                    onChange={(e) => setDraft({ ...draft, fsbo: e.target.value === 'yes' })}
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </Field>
                <Text label="Address" value={draft.address} onChange={(v) => setDraft({ ...draft, address: v })} />
                <Text label="City" value={draft.city} onChange={(v) => setDraft({ ...draft, city: v })} />
                <Text label="State" value={draft.state} onChange={(v) => setDraft({ ...draft, state: v })} />
                <Text label="ZIP" value={draft.zip} onChange={(v) => setDraft({ ...draft, zip: v })} />
                <Text label="MLS #" value={draft.mls || ''} onChange={(v) => setDraft({ ...draft, mls: v })} />
              </div>

              {/* Property Information */}
              <Section title="Property Information">
                <div className="grid gap-3 sm:grid-cols-3">
                  <Text label="Type" value={draft.details?.type || ''} onChange={(v)=>patchDetails(setDraft, draft, {type:v})} />
                  <Num  label="Year Built" value={draft.details?.yearBuilt ?? 0} onChange={(v)=>patchDetails(setDraft, draft, {yearBuilt:v})} />
                  <Num  label="Lot Size (sq ft)" value={draft.details?.lotSizeSqft ?? 0} onChange={(v)=>patchDetails(setDraft, draft, {lotSizeSqft:v})} />
                  <Num  label="Square Footage" value={draft.details?.sqft ?? 0} onChange={(v)=>patchDetails(setDraft, draft, {sqft:v})} />
                  <Num  label="Stories" value={draft.details?.stories ?? 1} onChange={(v)=>patchDetails(setDraft, draft, {stories:v})} />
                  <Num  label="Bedrooms" value={draft.details?.bedrooms ?? 0} onChange={(v)=>patchDetails(setDraft, draft, {bedrooms:v})} />
                  <Num  label="Bathrooms (Full)" value={draft.details?.bathroomsFull ?? 0} onChange={(v)=>patchDetails(setDraft, draft, {bathroomsFull:v})} />
                  <Num  label="Bathrooms (Half)" value={draft.details?.bathroomsHalf ?? 0} onChange={(v)=>patchDetails(setDraft, draft, {bathroomsHalf:v})} />
                  <Text label="Garage" value={draft.details?.garage || ''} onChange={(v)=>patchDetails(setDraft, draft, {garage:v})} />
                  <Text label="Heating/Cooling" value={draft.details?.hvac || ''} onChange={(v)=>patchDetails(setDraft, draft, {hvac:v})} />
                </div>
              </Section>

              {/* Interior */}
              <Section title="Interior Features">
                <Text label="Primary Suite" value={draft.details?.primarySuite || ''} onChange={(v)=>patchDetails(setDraft, draft, {primarySuite:v})} />
                <Text label="Kitchen" value={draft.details?.kitchen || ''} onChange={(v)=>patchDetails(setDraft, draft, {kitchen:v})} />
                <Text label="Flooring" value={draft.details?.flooring || ''} onChange={(v)=>patchDetails(setDraft, draft, {flooring:v})} />
                <Field label="Fireplace">
                  <select
                    className="w-full rounded border px-3 py-2"
                    value={draft.details?.fireplace ? 'yes' : 'no'}
                    onChange={(e)=>patchDetails(setDraft, draft, {fireplace: e.target.value==='yes'})}
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </Field>
                <Text label="Other Rooms" value={draft.details?.otherRooms || ''} onChange={(v)=>patchDetails(setDraft, draft, {otherRooms:v})} />
              </Section>

              {/* Exterior */}
              <Section title="Exterior Features">
                <Text label="Backyard" value={draft.details?.backyard || ''} onChange={(v)=>patchDetails(setDraft, draft, {backyard:v})} />
                <Text label="Pool" value={draft.details?.pool || ''} onChange={(v)=>patchDetails(setDraft, draft, {pool:v})} />
                <Text label="Roof" value={draft.details?.roof || ''} onChange={(v)=>patchDetails(setDraft, draft, {roof:v})} />
              </Section>

              {/* Community & Location */}
              <Section title="Community & Location">
                <Text label="Subdivision" value={draft.details?.subdivision || ''} onChange={(v)=>patchDetails(setDraft, draft, {subdivision:v})} />
                <Text label="School District" value={draft.details?.schoolDistrict || ''} onChange={(v)=>patchDetails(setDraft, draft, {schoolDistrict:v})} />
                <Text label="Nearby" value={draft.details?.nearby || ''} onChange={(v)=>patchDetails(setDraft, draft, {nearby:v})} />
              </Section>

              {/* Financial */}
              <Section title="Financial Information">
                <Num  label="Asking Price (USD)" value={draft.details?.price ?? 0} onChange={(v)=>patchDetails(setDraft, draft, {price:v})} />
                <Num  label="Annual Property Taxes" value={draft.details?.taxesAnnual ?? 0} onChange={(v)=>patchDetails(setDraft, draft, {taxesAnnual:v})} />
                <Num  label="HOA Fees (annual)" value={draft.details?.hoaAnnual ?? 0} onChange={(v)=>patchDetails(setDraft, draft, {hoaAnnual:v})} />
              </Section>

              {/* Seller */}
              <Section title="Seller Contact Information">
                <Text label="Seller Name" value={draft.details?.sellerName || ''} onChange={(v)=>patchDetails(setDraft, draft, {sellerName:v})} />
                <Text label="Seller Contact" value={draft.details?.sellerContact || ''} onChange={(v)=>patchDetails(setDraft, draft, {sellerContact:v})} />
                <Text label="Notes" value={draft.details?.notes || ''} onChange={(v)=>patchDetails(setDraft, draft, {notes:v})} />
              </Section>

              {/* Photos */}
              <Section title="Photos (max 20)">
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => addPhoto(e.target.files?.[0])}
                    className="text-sm file:mr-3 file:rounded-lg file:border file:bg-white hover:file:bg-gray-50"
                  />
                  <span className="text-xs text-gray-600">
                    First (main) photo is used as the primary image on other pages.
                  </span>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
                  {(draft.photos || []).map((p: Photo, idx: number) => (
                    <div key={idx} className="rounded-lg border p-2">
                      <div className="h-24 w-full overflow-hidden rounded bg-gray-100">
                        <img src={p.url} className="h-full w-full object-cover" alt={`photo-${idx}`} />
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <button
                          type="button"
                          className={[
                            "text-xs rounded px-2 py-1 border",
                            (draft.mainPhotoIndex ?? 0) === idx ? "bg-gray-900 text-white" : "hover:bg-gray-50"
                          ].join(" ")}
                          onClick={() => setMain(idx)}
                        >
                          { (draft.mainPhotoIndex ?? 0) === idx ? "Main" : "Set Main" }
                        </button>
                        <button
                          type="button"
                          className="text-xs rounded px-2 py-1 border hover:bg-gray-50"
                          onClick={() => removePhoto(idx)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Section>

              <div className="flex justify-end">
                <button className="rounded bg-gray-900 text-white px-4 py-2 text-sm hover:bg-black" onClick={save}>
                  Save
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="text-xs text-gray-500">
          Changes here sync with the Listings page (same store).
        </p>
      </div>
    </>
  );
}

/* -------- small UI helpers -------- */
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="text-sm">
      <span className="block text-gray-600">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
function Text({ label, value, onChange }: { label: string; value: string; onChange: (v: string)=>void }) {
  return (
    <Field label={label}>
      <input className="w-full rounded border px-3 py-2" value={value} onChange={(e)=>onChange(e.target.value)} />
    </Field>
  );
}
function Num({ label, value, onChange }: { label: string; value: number; onChange: (v: number)=>void }) {
  return (
    <Field label={label}>
      <input type="number" className="w-full rounded border px-3 py-2" value={value} onChange={(e)=>onChange(Number(e.target.value||0))} />
    </Field>
  );
}
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-medium">{title}</h3>
      <div className="mt-2 grid gap-3">{children}</div>
    </div>
  );
}

/* patch helper for nested details */
function patchDetails(setDraft: (v: any)=>void, draft: any, patch: Record<string, any>) {
  const next = { ...(draft.details || {}), ...patch };
  setDraft({ ...draft, details: next });
}
