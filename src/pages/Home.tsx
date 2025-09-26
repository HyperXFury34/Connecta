// src/pages/Home.tsx
import featuredPros from '../data/featured_pros.json'
import popularProjects from '../data/popular_projects.json'

export default function HomePage() {
  return (
    <>
      {/* HERO / SEARCH */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-10">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Find trusted pros. Get it done right.
          </h1>
          <p className="mt-2 text-gray-600">
            Search projects, compare professionals, and schedule with confidence.
          </p>

          {/* Search bar */}
          <div className="mt-6 flex gap-2">
            <input
              className="flex-1 rounded-lg border px-4 py-3"
              placeholder="Search for services or projects…"
            />
            <button className="rounded-lg bg-gray-900 text-white px-5 py-3 hover:bg-black">
              Search
            </button>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS — reduce to ~1/3 height (smaller paddings & text) */}
      <section className="bg-gray-50">
        <div className="mx-auto max-w-6xl px-6 py-4">
          <h2 className="text-xl font-bold">How it works</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border bg-white p-4">
              <div className="font-semibold text-sm">1. Tell us what you need</div>
              <p className="mt-1 text-gray-600 text-xs">Describe your project or browse popular services.</p>
            </div>
            <div className="rounded-2xl border bg-white p-4">
              <div className="font-semibold text-sm">2. Match with pros</div>
              <p className="mt-1 text-gray-600 text-xs">We surface vetted professionals in your area.</p>
            </div>
            <div className="rounded-2xl border bg-white p-4">
              <div className="font-semibold text-sm">3. Schedule &amp; go</div>
              <p className="mt-1 text-gray-600 text-xs">Compare, chat, and schedule — all in one place.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED PROS — driven by JSON w/ image support */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-10">
          <h2 className="text-2xl font-bold">Featured professionals</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredPros.map((pro) => (
              <div key={pro.id} className="rounded-2xl border p-5">
                <div
                  className="h-32 rounded-lg bg-gray-100 bg-cover bg-center"
                  style={{ backgroundImage: `url('${pro.img || '/placeholder-640x360.jpg'}')` }}
                  role="img"
                  aria-label={`${pro.name} photo`}
                />
                <div className="mt-3 font-semibold">{pro.name}</div>
                <div className="text-sm text-gray-600">{pro.tags}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS / TRUST — about 1/2 previous height + updated content */}
      <section className="bg-gray-50">
        <div className="mx-auto max-w-6xl px-6 py-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border bg-white p-5 text-center">
            <div className="text-2xl sm:text-3xl font-extrabold">3.4</div>
            <div className="mt-1 text-sm text-gray-600">Annual homeowner projects per year</div>
          </div>
          <div className="rounded-2xl border bg-white p-5 text-center">
            <div className="text-2xl sm:text-3xl font-extrabold">11.8 yrs</div>
            <div className="mt-1 text-sm text-gray-600">Average homeownership time</div>
          </div>
          <div className="rounded-2xl border bg-white p-5 text-center">
            <div className="text-2xl sm:text-3xl font-extrabold">4.85★</div>
            <div className="mt-1 text-sm text-gray-600">Average pro rating</div>
          </div>
        </div>
      </section>

      {/* POPULAR PROJECTS — now supports images via JSON */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-10">
          <h2 className="text-2xl font-bold">Popular projects</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {popularProjects.map((p) => (
              <a key={p.slug} href="/public-jobs" className="rounded-xl border hover:bg-gray-50 overflow-hidden">
                <div
                  className="h-32 w-full bg-gray-100 bg-cover bg-center"
                  style={{ backgroundImage: `url('${p.img || '/placeholder-640x360.jpg'}')` }}
                  role="img"
                  aria-label={`${p.title} image`}
                />
                <div className="p-4">
                  <div className="font-medium">{p.title}</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* CTA → new /post-project-dev route for visitors (not logged in) */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-12 text-center">
          <h2 className="text-2xl font-bold">Ready to start?</h2>
          <p className="mt-2 text-gray-600">Tell us about your project — we’ll match you with the right pros.</p>
          <a
            href="/post-project-dev"
            className="mt-5 inline-flex items-center rounded-lg bg-gray-900 px-5 py-3 text-white hover:bg-black"
          >
            Request a quote
          </a>
        </div>
      </section>
    </>
  )
}
