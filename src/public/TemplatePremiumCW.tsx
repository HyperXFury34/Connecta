// src/public/TemplatePremiumCW.tsx
import CompactContactCard from "../components/CompactContactCard"

export default function TemplatePremiumCW({ profile }: { profile: any }) {
  const p = profile || {}
  const f = p.templateFeatures || {}
  const services: string[] = Array.isArray(p.services) ? p.services : []

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Hero */}
      {f.hero !== false && (
        <section className="mx-auto max-w-6xl px-6 pt-16 pb-10 text-center">
          {p.heroImageUrl && (
            <img src={p.heroImageUrl} alt={p.businessName} className="mx-auto mb-6 aspect-[16/6] w-full rounded-2xl object-cover" />
          )}
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">{p.businessName}</h1>
          <p className="mt-2 text-lg text-gray-600">{p.tagline}</p>
        </section>
      )}

      {/* Main grid: 2/3 content + 1/3 compact form */}
      <main className="mx-auto max-w-6xl px-6 pb-16 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          {/* About */}
          {f.about !== false && (
            <div className="rounded-2xl border p-6">
              <h2 className="text-xl font-semibold">About</h2>
              <p className="mt-3 leading-relaxed text-gray-700">{p.bioLong}</p>
            </div>
          )}

          {/* Services */}
          {f.services !== false && services.length > 0 && (
            <div className="rounded-2xl border p-6">
              <h2 className="text-xl font-semibold">Services</h2>
              <ul className="mt-3 grid sm:grid-cols-2 gap-2">
                {services.map((s: string, i: number) => (
                  <li key={i} className="rounded border px-3 py-2">{s}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Gallery */}
          {f.gallery !== false && Array.isArray(p.gallery) && p.gallery.length > 0 && (
            <div className="rounded-2xl border p-6">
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

          {/* Testimonials (placeholder) */}
          {f.testimonials !== false && (
            <div className="rounded-2xl border p-6">
              <h2 className="text-xl font-semibold">What clients say</h2>
              <ul className="mt-3 space-y-2 text-sm text-gray-700">
                <li>“Outstanding quality and communication.” — A.H.</li>
                <li>“On time, on budget, highly recommend.” — M.K.</li>
              </ul>
            </div>
          )}

          {/* FAQs (placeholder) */}
          {f.faqs !== false && (
            <div className="rounded-2xl border p-6">
              <h2 className="text-xl font-semibold">FAQs</h2>
              <div className="mt-3 space-y-3 text-sm text-gray-700">
                <div><b>Are estimates free?</b><div>Yes, we offer free estimates.</div></div>
                <div><b>Are you insured?</b><div>Yes, fully licensed and insured.</div></div>
              </div>
            </div>
          )}
        </div>

        {/* 1/3 width compact contact card */}
        {f.contactCard !== false && (
          <aside className="lg:col-span-1">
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
