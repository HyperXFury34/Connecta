// src/public/TemplatePremiumDH.tsx
import CompactContactCard from "../components/CompactContactCard"

export default function TemplatePremiumDH({ profile }: { profile: any }) {
  const p = profile || {}
  const f = p.templateFeatures || {}
  const services: string[] = Array.isArray(p.services) ? p.services : []

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {f.hero !== false && (
        <header className="bg-white border-b">
          <div className="mx-auto max-w-6xl px-6 py-10">
            {p.heroImageUrl && (
              <img src={p.heroImageUrl} alt={p.businessName} className="mb-6 aspect-[16/6] w-full rounded-2xl object-cover" />
            )}
            <div className="text-3xl font-bold">{p.businessName}</div>
            <div className="text-gray-600">{p.tagline}</div>
          </div>
        </header>
      )}

      <main className="mx-auto max-w-6xl px-6 py-10 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          {f.about !== false && (
            <div className="rounded-2xl border bg-white p-6">
              <h2 className="text-xl font-semibold">About</h2>
              <p className="mt-2 text-gray-700">{p.bioLong}</p>
            </div>
          )}

          {f.services !== false && services.length > 0 && (
            <div className="rounded-2xl border bg-white p-6">
              <h2 className="text-xl font-semibold">Services</h2>
              <ul className="mt-3 grid sm:grid-cols-2 gap-2">
                {services.map((s: string, i: number) => (
                  <li key={i} className="rounded border px-3 py-2">{s}</li>
                ))}
              </ul>
            </div>
          )}

          {f.gallery !== false && Array.isArray(p.gallery) && p.gallery.length > 0 && (
            <div className="rounded-2xl border bg-white p-6">
              <h2 className="text-xl font-semibold">Gallery</h2>
              <div className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {p.gallery.map((g: any, i: number) => (
                  <figure key={i} className="rounded overflow-hidden border">
                    <img src={g.imageUrl} alt={g.caption || 'Gallery'} className="w-full h-44 object-cover" />
                    {g.caption && <figcaption className="px-3 py-2 text-xs text-gray-600">{g.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </div>
          )}

          {f.testimonials !== false && (
            <div className="rounded-2xl border bg-white p-6">
              <h2 className="text-xl font-semibold">Testimonials</h2>
              <ul className="mt-3 space-y-2 text-sm text-gray-700">
                <li>“Fantastic communication.” — J.R.</li>
                <li>“Workmanship was excellent.” — P.S.</li>
              </ul>
            </div>
          )}

          {f.faqs !== false && (
            <div className="rounded-2xl border bg-white p-6">
              <h2 className="text-xl font-semibold">FAQs</h2>
              <ul className="mt-3 text-sm text-gray-700 space-y-2">
                <li><b>Do you offer emergency service?</b> Yes, call us.</li>
                <li><b>Do you handle permits?</b> Yes, where applicable.</li>
              </ul>
            </div>
          )}
        </div>

        {f.contactCard !== false && (
          <aside>
            <CompactContactCard schedulerUrl={p.schedulerUrl} />
            <div className="mt-4 text-sm text-gray-600">
              {p.phone || 'N/A'} • {p.email || 'N/A'}
            </div>
          </aside>
        )}
      </main>

      <footer className="mx-auto max-w-6xl px-6 pb-10 text-xs text-gray-500 text-center">
        © {new Date().getFullYear()} {p.businessName}
      </footer>
    </div>
  )
}
