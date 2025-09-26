// src/public/TemplateBusiness.tsx
import { useState } from "react";

export default function TemplateBusiness({ profile }: { profile: any }) {
  const {
    name = "Your Company Name",
    location = "Texas",
    phone = "",
    email = "",
    services = ["Kitchen & Bath", "Additions", "Roofing", "Electrical", "HVAC"],
    bio = "We’re a licensed & insured general contractor serving Texas — quality craftsmanship, clear timelines, and fair pricing.",
    portfolio = [
      { title: "Kitchen Remodel", imgUrl: "", desc: "Open-concept kitchen with custom cabinetry." },
      { title: "Roof Replacement", imgUrl: "", desc: "Architectural shingles; hail-resistant." },
      { title: "Bathroom Refresh", imgUrl: "", desc: "New tile, vanity, and fixtures." },
    ],
  } = profile || {};

  const [sent, setSent] = useState(false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      {/* HEADER */}
      <header className="mx-auto max-w-5xl px-6 py-10 text-center">
        <h1 className="text-3xl sm:text-5xl font-extrabold">{name}</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-300">
          Licensed General Contractor — {location}
        </p>
      </header>

      {/* SERVICES */}
      <section className="mx-auto max-w-5xl px-6 py-6">
        <h2 className="text-2xl font-bold">Services</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s: string, i: number) => (
            <li
              key={i}
              className="rounded-xl border p-3 bg-white dark:bg-gray-900 dark:border-gray-800"
            >
              {s}
            </li>
          ))}
        </ul>
      </section>

      {/* ABOUT */}
      <section className="mx-auto max-w-5xl px-6 py-6">
        <h2 className="text-2xl font-bold">About</h2>
        <p className="mt-2 text-gray-700 dark:text-gray-300">{bio}</p>
      </section>

      {/* PORTFOLIO */}
      <section className="mx-auto max-w-5xl px-6 py-6">
        <h2 className="text-2xl font-bold">Portfolio</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {portfolio.map((p: any, i: number) => (
            <div
              key={i}
              className="rounded-2xl border bg-white dark:bg-gray-900 dark:border-gray-800 p-4"
            >
              <div className="aspect-video rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden" />
              <div className="mt-3 font-semibold">{p.title}</div>
              <div className="text-sm text-gray-600 dark:text-gray-300">{p.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CONSULT FORM (no redirects/links) */}
      <section className="mx-auto max-w-5xl px-6 py-8">
        <h2 className="text-2xl font-bold">Schedule a Consult</h2>
        {sent ? (
          <div className="mt-4 rounded-lg border bg-green-50 border-green-200 text-green-800 px-4 py-3">
            Thanks! We’ll reach out shortly.
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-4 grid gap-3 sm:grid-cols-2">
            <input
              className="rounded-lg border px-3 py-2 dark:bg-gray-900 dark:border-gray-700"
              placeholder="Your name"
              required
            />
            <input
              className="rounded-lg border px-3 py-2 dark:bg-gray-900 dark:border-gray-700"
              placeholder="Phone or email"
              required
            />
            <textarea
              className="sm:col-span-2 rounded-lg border px-3 py-2 dark:bg-gray-900 dark:border-gray-700"
              placeholder="Project details"
              rows={4}
              required
            />
            <button className="sm:col-span-2 rounded-lg bg-gray-900 text-white px-4 py-2 hover:bg-black">
              Request Consult
            </button>
          </form>
        )}
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
          Contact: {phone ? phone : "N/A"} • {email ? email : "N/A"}
        </p>
      </section>

      <footer className="mx-auto max-w-5xl px-6 py-10 text-xs text-gray-500 dark:text-gray-400">
        © {new Date().getFullYear()} {name}
      </footer>
    </div>
  );
}
