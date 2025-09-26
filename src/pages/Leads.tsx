// src/pages/Leads.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import Shell from "../layout/Shell";
import { useAppStore, type RoleOpt } from "../State/appStore";

type PrefComm = "text" | "call" | "email";
type Channel = "Google Ads" | "Facebook" | "Open House" | "Referral" | "Other";
type RoleType = "Buyer" | "Seller" | "Investor";
type Funnel =
  | "New Lead"
  | "Contacted"
  | "Appointment Set"
  | "Active Client"
  | "Under Contract"
  | "Closed";

type Attachment = {
  id: string;
  name: string;
  desc?: string;
  url: string;
  mime?: string;
  size?: number;
  addedAt?: string;
  kind?: "Informational" | "Approval Letter" | "Legal Document" | "Other";
};

type Contact = {
  id: string;
  name: string;
  phone: string;
  email: string;
  preferredComm?: PrefComm;
  priceRange?: string;
  location?: string;
  bedsBaths?: string;
  style?: string;
  timeline?: "0–3 months" | "3–6 months" | "6+ months";
  channel?: Channel;
  campaignId?: string;
  capturedAt?: string;
  role?: RoleType;
  preApproval?: "Yes" | "No" | "Unknown";
  budgetFit?: "Aligned" | "Stretch" | "Below Market" | "Unknown";
  urgencyNotes?: string;
  listingsViewed?: string[];
  lastContact?: string;
  responseRate?: string;
  status?: Funnel | "New Lead";
  tags?: string[];
  attachments?: Attachment[];
};

const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

// ---------------- Utils ----------------
function groupByAlpha(contacts: Contact[]): Record<string, Contact[]> {
  const map: Record<string, Contact[]> = {};
  for (const c of contacts) {
    const letter = (c.name?.trim()?.[0] || "#").toUpperCase();
    const key = /[A-Z]/.test(letter) ? letter : "#";
    map[key] ||= [];
    map[key].push(c);
  }
  for (const k of Object.keys(map)) map[k].sort((a, b) => a.name.localeCompare(b.name));
  return map;
}
function daysSince(dateStr?: string) {
  if (!dateStr) return Infinity;
  const a = new Date(dateStr).getTime();
  const b = new Date().getTime();
  return Math.floor((b - a) / (1000 * 60 * 60 * 24));
}
function toCSV(rows: Record<string, any>[], headers: string[]) {
  const esc = (v: any) => `"${String(v ?? "").replace(/"/g, '""').replace(/\n/g, " ")}"`;
  const head = headers.map(esc).join(",");
  const body = rows
    .map((r) =>
      headers.map((h) => esc(Array.isArray(r[h]) ? r[h].join("; ") : r[h])).join(",")
    )
    .join("\n");
  return `${head}\n${body}`;
}
function fromCSV(text: string): Record<string, string>[] {
  const lines = text.replace(/\r/g, "").split("\n").filter(Boolean);
  if (!lines.length) return [];
  const parseLine = (line: string) => {
    const out: string[] = [];
    let i = 0,
      cur = "",
      inQ = false;
    while (i < line.length) {
      const ch = line[i];
      if (inQ) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i += 2;
          continue;
        }
        if (ch === '"') {
          inQ = false;
          i++;
          continue;
        }
        cur += ch;
        i++;
        continue;
      } else {
        if (ch === '"') {
          inQ = true;
          i++;
          continue;
        }
        if (ch === ",") {
          out.push(cur);
          cur = "";
          i++;
          continue;
        }
        cur += ch;
        i++;
        continue;
      }
    }
    out.push(cur);
    return out;
  };
  const headers = parseLine(lines[0]).map((h) => h.trim());
  return lines.slice(1).map((l) => {
    const cols = parseLine(l);
    const rec: Record<string, string> = {};
    headers.forEach((h, idx) => (rec[h] = cols[idx] ?? ""));
    return rec;
  });
}

// ---------------- Component ----------------
export default function Leads() {
  // Global role (read-only—used for a few labels)
  const rolePref = useAppStore((s) => s.rolePref);

  // Pull contacts from the shared store so this stays in sync with Refer
  const contactsAll = useAppStore((s) => s.contacts);

  // Local working copy (for filters/edits/attachments on this page only)
  const [contacts, setContacts] = useState<Contact[]>(
    contactsAll
      .map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone || "",
        email: c.email,
        role: (c.role as RoleType) || undefined,
        preferredComm: "text",
        status: "New Lead",
        tags: c.tags || [],
        attachments: [],
      }))
      .sort((a, b) => a.name.localeCompare(b.name))
  );

  useEffect(() => {
    // If store changes (or after seed), refresh the page list
    setContacts(
      contactsAll
        .map((c) => ({
          id: c.id,
          name: c.name,
          phone: c.phone || "",
          email: c.email,
          role: (c.role as RoleType) || undefined,
          preferredComm: "text",
          status: "New Lead",
          tags: c.tags || [],
          attachments: [],
        }))
        .sort((a, b) => a.name.localeCompare(b.name))
    );
    setSelectedId(null);
    setDraft(null);
    setMeetingMode(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contactsAll]);

  const [q, setQ] = useState("");
  const [smart, setSmart] = useState<
    "All" | "NoContact7" | "New" | "UnderContract" | "Closed" | "Buyers" | "Sellers" | "Investors"
  >("All");

  // Selection + edit state
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = contacts.find((c) => c.id === selectedId) || null;

  // Meeting mode (right pane swap)
  const [meetingMode, setMeetingMode] = useState(false);

  // Modal: Send Attachment
  const [sendOpen, setSendOpen] = useState(false);
  const [sendKind, setSendKind] = useState<Attachment["kind"]>("Informational");
  const [sendTemplate, setSendTemplate] = useState<string>("Welcome");
  const [sendTo, setSendTo] = useState<string>("");

  // Single draft definition (fixes “Identifier 'draft' has already been declared.”)
  const [draft, setDraft] = useState<Contact | null>(null);

  useEffect(() => {
    setDraft(selected ? { ...selected } : null);
    setSendTo(selected?.email || "");
  }, [selectedId]); // eslint-disable-line

  // filtered + alphabetized
  const filtered = useMemo(() => {
    let base = [...contacts];
    switch (smart) {
      case "NoContact7":
        base = base.filter((c) => daysSince(c.lastContact) >= 7);
        break;
      case "New":
        base = base.filter((c) => c.status === "New Lead");
        break;
      case "UnderContract":
        base = base.filter((c) => c.status === "Under Contract");
        break;
      case "Closed":
        base = base.filter((c) => c.status === "Closed");
        break;
      case "Buyers":
        base = base.filter((c) => c.role === "Buyer");
        break;
      case "Sellers":
        base = base.filter((c) => c.role === "Seller");
        break;
      case "Investors":
        base = base.filter((c) => c.role === "Investor");
        break;
      default:
        break;
    }
    const needle = q.trim().toLowerCase();
    if (needle) {
      base = base.filter((c) =>
        [
          c.name,
          c.email,
          c.phone,
          c.location,
          c.role,
          c.status,
          c.channel,
          c.campaignId,
          (c.tags || []).join(" "),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(needle)
      );
    }
    return base.sort((a, b) => a.name.localeCompare(b.name));
  }, [contacts, q, smart]);

  const groups = useMemo(() => groupByAlpha(filtered), [filtered]);

  // Scroll spy for A–Z
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [activeLetter, setActiveLetter] = useState<string>(ALPHA[0]);

  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          const id = (visible[0].target as HTMLElement).dataset["letter"];
          if (id) setActiveLetter(id);
        }
      },
      { root, rootMargin: "0px 0px -70% 0px", threshold: [0, 0.1, 0.5, 1] }
    );
    Object.keys(groups).forEach((letter) => {
      const el = sectionRefs.current[letter];
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [groups]);

  const scrollTo = (letter: string) => {
    const el = sectionRefs.current[letter];
    const root = scrollRef.current;
    if (el && root) root.scrollTo({ top: el.offsetTop - 8, behavior: "smooth" });
  };

  // CSV helpers
  const headers = [
    "id",
    "name",
    "phone",
    "email",
    "preferredComm",
    "priceRange",
    "location",
    "bedsBaths",
    "style",
    "timeline",
    "channel",
    "campaignId",
    "capturedAt",
    "role",
    "preApproval",
    "budgetFit",
    "urgencyNotes",
    "listingsViewed",
    "lastContact",
    "responseRate",
    "status",
    "tags",
  ];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const handleExport = () => {
    const rows = contacts.map((c) => ({
      ...c,
      listingsViewed: (c.listingsViewed || []).join("; "),
      tags: (c.tags || []).join("; "),
    }));
    const csv = toCSV(rows as any, headers);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "contacts.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };
  const handleTemplate = () => {
    const sample = {
      id: "c-sample",
      name: "Sample Name",
      phone: "(555) 555-5555",
      email: "sample@example.com",
      preferredComm: "text",
      priceRange: "$300k–$450k",
      location: "Your City",
      bedsBaths: "3bd / 2ba",
      style: "Single-Family",
      timeline: "0–3 months",
      channel: "Other",
      campaignId: "",
      capturedAt: "2026-09-17",
      role: "Buyer",
      preApproval: "Unknown",
      budgetFit: "Unknown",
      urgencyNotes: "",
      listingsViewed: "123 Main St; 456 Park Ave",
      lastContact: "2026-09-17",
      responseRate: "Opens 0% • Replies 0%",
      status: "New Lead",
      tags: "hot; referral",
    };
    const csv = toCSV([sample] as any, headers);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "contacts_template.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };
  const handleImport = async (file: File) => {
    const text = await file.text();
    const rows = fromCSV(text);
    const toContact = (r: Record<string, string>): Contact => ({
      id: r.id || `c-${Math.random().toString(36).slice(2, 8)}`,
      name: r.name || "",
      phone: r.phone || "",
      email: r.email || "",
      preferredComm: (r.preferredComm as PrefComm) || "text",
      priceRange: r.priceRange || "",
      location: r.location || "",
      bedsBaths: r.bedsBaths || "",
      style: r.style || "",
      timeline: (r.timeline as any) || undefined,
      channel: (r.channel as Channel) || "Other",
      campaignId: r.campaignId || "",
      capturedAt: r.capturedAt || "",
      role: (r.role as RoleType) || undefined,
      preApproval: (r.preApproval as any) || "Unknown",
      budgetFit: (r.budgetFit as any) || "Unknown",
      urgencyNotes: r.urgencyNotes || "",
      listingsViewed: (r.listingsViewed || "")
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean),
      lastContact: r.lastContact || "",
      responseRate: r.responseRate || "",
      status: (r.status as Funnel) || "New Lead",
      tags: (r.tags || "").split(";").map((s) => s.trim()).filter(Boolean),
      attachments: [],
    });
    const imported = rows.map(toContact);
    setContacts((prev) => {
      const map = new Map<string, Contact>();
      [...prev, ...imported].forEach((c) => map.set(c.id, c));
      return Array.from(map.values());
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Save draft back to page list (local)
  const handleSave = () => {
    if (!draft) return;
    setContacts((prev) => prev.map((c) => (c.id === draft.id ? { ...draft } : c)));
  };

  // Tags
  const addTag = (t: string) => {
    if (!draft) return;
    const tag = t.trim();
    if (!tag) return;
    const next = Array.from(new Set([...(draft.tags || []), tag]));
    setDraft({ ...draft, tags: next });
  };
  const removeTag = (tag: string) => {
    if (!draft) return;
    setDraft({ ...draft, tags: (draft.tags || []).filter((x) => x !== tag) });
  };

  // Upload attachments for a contact (from left list)
  const handleAttach = (contactId: string, files: FileList | null) => {
    if (!files || files.length === 0) return;
    setContacts((prev) =>
      prev.map((c) => {
        if (c.id !== contactId) return c;
        const next = [...(c.attachments || [])];
        Array.from(files).forEach((f) => {
          const url = URL.createObjectURL(f);
          next.push({
            id: `att-${Math.random().toString(36).slice(2, 9)}`,
            name: f.name,
            url,
            mime: f.type,
            size: f.size,
            addedAt: new Date().toISOString().slice(0, 10),
            kind: "Other",
            desc: "",
          });
        });
        return { ...c, attachments: next };
      })
    );
  };

  return (
    <>
      <div className="flex h-[calc(100vh-64px)]">
        {/* Main content */}
        <div className="flex-1 min-w-0 p-6">
          {/* Page header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold">Leads & Contacts</h1>
              <p className="text-sm text-gray-600">
                Address book with filtering, smart lists, A–Z quick jump, CSV template/import/export, and attachments.
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-2">
                <input
                  placeholder="Search name, email, phone, tag…"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className="w-64 rounded-lg border px-3 py-2 text-sm"
                />
                <select
                  value={smart}
                  onChange={(e) => setSmart(e.target.value as any)}
                  className="rounded-lg border px-3 py-2 text-sm"
                  title="Smart List"
                >
                  <option value="All">All</option>
                  <option value="NoContact7">No contact in 7 days</option>
                  <option value="New">New Leads</option>
                  <option value="UnderContract">Under Contract</option>
                  <option value="Closed">Closed</option>
                  <option value="Buyers">Buyers</option>
                  <option value="Sellers">Sellers</option>
                  <option value="Investors">Investors</option>
                </select>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImport(f);
                  }}
                />
                <button
                  type="button"
                  className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
                  onClick={handleTemplate}
                  title="Download a CSV template"
                >
                  CSV Template
                </button>
                <button
                  type="button"
                  className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Import CSV
                </button>
                <button
                  type="button"
                  className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
                  onClick={handleExport}
                >
                  Export CSV
                </button>
              </div>

              {/* Tag legend */}
              <details className="text-xs text-gray-600">
                <summary className="cursor-pointer select-none">Tag legend (click to expand)</summary>
                <div className="mt-1 grid grid-cols-2 gap-x-6 gap-y-1">
                  <div><span className="font-medium">hot</span>: High intent / likely to transact soon</div>
                  <div><span className="font-medium">relocation</span>: Moving into the area / time-bound</div>
                  <div><span className="font-medium">referral</span>: Came from your SOI or past client</div>
                  <div><span className="font-medium">first-time</span>: First-time buyer; needs education</div>
                  <div><span className="font-medium">listing-soon</span>: Seller likely to list soon</div>
                  <div><span className="font-medium">investor</span>: Investment-focused; ROI/cap rate driven</div>
                  <div><span className="font-medium">warm</span>: Engaged but not urgent</div>
                </div>
              </details>
            </div>
          </div>

          {/* List + details layout */}
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6 h-[calc(100%-96px)]">
            {/* Scrollable list */}
            <div ref={scrollRef} className="relative rounded-2xl border bg-white p-4 overflow-y-auto">
              {ALPHA.map((L) => {
                const list = groups[L] || [];
                if (list.length === 0) return null;
                return (
                  <div key={L} className="mb-5">
                    <div
                      ref={(el) => (sectionRefs.current[L] = el)}
                      data-letter={L}
                      className="sticky top-0 z-10 -mx-4 px-4 py-1 bg-white/80 backdrop-blur border-b"
                    >
                      <div className="text-xs font-semibold tracking-widest text-gray-700">{L}</div>
                    </div>

                    <ul className="divide-y">
                      {list.map((c) => {
                        const isSelected = selectedId === c.id;
                        const docsCount = c.attachments?.length || 0;
                        return (
                          <li key={c.id} className="py-3">
                            <div className="relative flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="font-medium truncate">{c.name}</div>

                                <div className="text-xs text-gray-600 mt-0.5">
                                  <span className="font-medium">Tags:</span>{" "}
                                  {(c.tags || []).length === 0 ? (
                                    <span className="text-gray-400">none</span>
                                  ) : (
                                    (c.tags || []).map((t) => (
                                      <span
                                        key={t}
                                        className="inline-block mr-1 mb-0.5 rounded-full border px-2 py-0.5"
                                      >
                                        {t}
                                      </span>
                                    ))
                                  )}
                                </div>

                                <div className="mt-1 text-xs text-gray-500">
                                  {c.role || "—"} {c.status ? `• ${c.status}` : ""}
                                </div>
                                <div className="mt-1 text-sm">
                                  <span className="text-gray-500">Phone:</span> {c.phone} &nbsp;•&nbsp;
                                  <span className="text-gray-500">Email:</span> {c.email}
                                </div>
                                <div className="mt-1 text-xs text-gray-600">
                                  Pref: {c.preferredComm || "text"}{" "}
                                  {c.channel ? (
                                    <>
                                      &nbsp;|&nbsp; Src: {c.channel}
                                      {c.campaignId ? ` (${c.campaignId})` : ""}
                                    </>
                                  ) : null}{" "}
                                  {c.capturedAt ? <> &nbsp;|&nbsp; Captured: {c.capturedAt}</> : null}
                                </div>
                                {(c.priceRange || c.location || c.bedsBaths || c.style || c.timeline) && (
                                  <div className="mt-1 text-xs text-gray-600">
                                    Prefs: {c.priceRange || "—"} • {c.location || "—"} • {c.bedsBaths || "—"} •{" "}
                                    {c.style || "—"} • {c.timeline || "—"}
                                  </div>
                                )}
                                <div className="mt-1 text-xs text-gray-700">
                                  <span className="font-medium">Docs:</span> {docsCount}
                                </div>
                              </div>

                              <div className="text-right text-xs text-gray-500 shrink-0">
                                <div>Last contact: {c.lastContact || "—"}</div>
                                <div>{c.responseRate || ""}</div>
                                <button
                                  type="button"
                                  className={`mt-2 rounded-lg px-2 py-1 text-xs border ${
                                    isSelected ? "bg-green-600 border-green-700 text-white" : "hover:bg-gray-50"
                                  }`}
                                  onClick={() => {
                                    setSelectedId(c.id);
                                    setDraft(c);
                                    setMeetingMode(false);
                                  }}
                                  title="Open in details"
                                >
                                  {isSelected ? "Selected" : "Select"}
                                </button>
                              </div>

                              {/* bottom-right chip + upload + meeting */}
                              <div className="absolute right-0 -bottom-2 flex items-center gap-2">
                                <span className="inline-flex items-center gap-1 text-[11px] rounded-full border px-2 py-0.5 bg-white">
                                  <span aria-hidden>📎</span>
                                  {docsCount}
                                </span>
                                <label className="text-[11px] rounded border px-2 py-0.5 cursor-pointer hover:bg-gray-50">
                                  Upload
                                  <input
                                    type="file"
                                    multiple
                                    className="hidden"
                                    onChange={(e) => handleAttach(c.id, e.target.files)}
                                  />
                                </label>
                                <button
                                  type="button"
                                  className="text-[11px] rounded border px-2 py-0.5 hover:bg-gray-50"
                                  onClick={() => {
                                    setSelectedId(c.id);
                                    setDraft(c);
                                    setMeetingMode(true);
                                  }}
                                  title="Schedule a meeting with this contact"
                                >
                                  Schedule a meeting
                                </button>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
              {Object.values(groups).every((arr) => !arr?.length) && (
                <div className="text-sm text-gray-500">No contacts found.</div>
              )}
            </div>

            {/* Details/Meeting pane */}
            <div className="rounded-2xl border bg-white p-4 overflow-y-auto text-[13px]">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Contact Details</h2>
                {draft && (
                  <div className="flex items-center gap-3">
                    {meetingMode ? (
                      <button
                        className="text-blue-600 hover:underline text-[13px]"
                        onClick={() => setMeetingMode(false)}
                      >
                        Back to Details
                      </button>
                    ) : (
                      <button
                        className="text-blue-600 hover:underline text-[13px]"
                        onClick={() => setMeetingMode(true)}
                      >
                        Schedule a Meeting
                      </button>
                    )}
                    <button
                      className="text-blue-600 hover:underline text-[13px]"
                      onClick={() => setSendOpen(true)}
                    >
                      Send an Attachment
                    </button>
                  </div>
                )}
              </div>

              {!draft && (
                <p className="text-gray-600">Select a contact using the green “Select” button.</p>
              )}

              {/* Meeting composer */}
              {meetingMode && draft && (
                <div className="mt-3 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input
                      label="To (verify email)"
                      value={draft.email}
                      onChange={(v) => setDraft({ ...draft, email: v })}
                    />
                    <Input
                      label="Subject"
                      value={`Meeting with ${draft.name}`}
                      onChange={() => {}}
                    />
                    <Input label="Date" value={new Date().toISOString().slice(0, 10)} onChange={() => {}} />
                    <Input label="Time (local)" value="10:00" onChange={() => {}} />
                    <Input label="Duration (minutes)" value="30" onChange={() => {}} />
                    <Input label="Location / Video Link" value="Google Meet" onChange={() => {}} />
                  </div>
                  <TextArea
                    label="Agenda"
                    rows={4}
                    value={
                      rolePref === "General Contractor"
                        ? "Scope, budget, schedule"
                        : "Home criteria, financing, timeline"
                    }
                    onChange={() => {}}
                  />
                  <Input
                    label="Additional Attendees (emails, comma-separated)"
                    value=""
                    onChange={() => {}}
                  />
                  <div className="flex gap-2">
                    <button className="rounded-lg bg-gray-900 text-white px-4 py-2 text-[13px] hover:bg-black">
                      Send Invite
                    </button>
                    <button
                      className="rounded-lg border px-4 py-2 text-[13px] hover:bg-gray-50"
                      onClick={() => setMeetingMode(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Details editor */}
              {!meetingMode && draft && (
                <>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input label="Name" value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
                    <Input
                      label="Preferred Communication"
                      value={draft.preferredComm || "text"}
                      onChange={(v) => setDraft({ ...draft, preferredComm: v as PrefComm })}
                      placeholder="text | call | email"
                    />
                    <Input label="Phone" value={draft.phone} onChange={(v) => setDraft({ ...draft, phone: v })} />
                    <Input label="Email" value={draft.email} onChange={(v) => setDraft({ ...draft, email: v })} />
                    <Input
                      label="Role"
                      value={draft.role || ""}
                      onChange={(v) => setDraft({ ...draft, role: v as RoleType })}
                      placeholder="Buyer | Seller | Investor"
                    />
                    <Input
                      label="Status / Funnel"
                      value={draft.status || "New Lead"}
                      onChange={(v) => setDraft({ ...draft, status: v as Funnel })}
                      placeholder="New Lead → Closed"
                    />
                    <Input
                      label={rolePref === "General Contractor" ? "Budget" : "Price Range"}
                      value={draft.priceRange || ""}
                      onChange={(v) => setDraft({ ...draft, priceRange: v })}
                    />
                    <Input
                      label={
                        rolePref === "General Contractor" ? "Site Address" : "Location (zips/neighborhoods)"
                      }
                      value={draft.location || ""}
                      onChange={(v) => setDraft({ ...draft, location: v })}
                    />
                    <Input
                      label={rolePref === "General Contractor" ? "Trade(s)" : "Beds / Baths"}
                      value={draft.bedsBaths || ""}
                      onChange={(v) => setDraft({ ...draft, bedsBaths: v })}
                    />
                    <Input
                      label={rolePref === "General Contractor" ? "Project Type" : "Style"}
                      value={draft.style || ""}
                      onChange={(v) => setDraft({ ...draft, style: v })}
                    />
                    <Input
                      label="Timeline"
                      value={draft.timeline || ""}
                      onChange={(v) => setDraft({ ...draft, timeline: v as any })}
                      placeholder="0–3 / 3–6 / 6+ months"
                    />
                    <Input
                      label="Channel"
                      value={draft.channel || ""}
                      onChange={(v) => setDraft({ ...draft, channel: v as Channel })}
                      placeholder="Google Ads / Facebook / Open House / Referral"
                    />
                    <Input
                      label="Campaign ID"
                      value={draft.campaignId || ""}
                      onChange={(v) => setDraft({ ...draft, campaignId: v })}
                    />
                    <Input
                      label="Captured At"
                      value={draft.capturedAt || ""}
                      onChange={(v) => setDraft({ ...draft, capturedAt: v })}
                      placeholder="YYYY-MM-DD"
                    />
                    <Input
                      label="Pre-approval Status"
                      value={draft.preApproval || ""}
                      onChange={(v) => setDraft({ ...draft, preApproval: v as any })}
                      placeholder="Yes / No / Unknown"
                    />
                    <Input
                      label="Budget Fit"
                      value={draft.budgetFit || ""}
                      onChange={(v) => setDraft({ ...draft, budgetFit: v as any })}
                      placeholder="Aligned / Stretch / Below Market / Unknown"
                    />
                    <TextArea
                      label={
                        rolePref === "General Contractor"
                          ? "Selections / Notes (comma-separated)"
                          : "Listings Viewed (comma-separated)"
                      }
                      value={(draft.listingsViewed || []).join(", ")}
                      onChange={(v) =>
                        setDraft({
                          ...draft,
                          listingsViewed: v
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      rows={3}
                    />
                    <Input
                      label="Last Contact Date"
                      value={draft.lastContact || ""}
                      onChange={(v) => setDraft({ ...draft, lastContact: v })}
                      placeholder="YYYY-MM-DD"
                    />
                    <Input
                      label="Response Rate"
                      value={draft.responseRate || ""}
                      onChange={(v) => setDraft({ ...draft, responseRate: v })}
                      placeholder="Opens % • Replies %"
                    />
                  </div>

                  {/* Tags editor */}
                  <div className="mt-3">
                    <div className="mb-1">
                      <span className="font-medium">Tags:</span>{" "}
                      <span className="text-gray-600">Add/remove labels to segment this contact.</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(draft.tags || []).map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs"
                        >
                          {t}
                          <button
                            type="button"
                            className="text-gray-500 hover:text-gray-700"
                            onClick={() => removeTag(t)}
                            title="Remove tag"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                      <TagAdder onAdd={(t) => addTag(t)} />
                    </div>
                  </div>

                  {/* Attachments list */}
                  <div className="mt-4">
                    <h3 className="font-semibold text-[13px]">Attachments</h3>
                    {draft.attachments && draft.attachments.length > 0 ? (
                      <ul className="mt-2 space-y-2">
                        {draft.attachments!.map((att) => (
                          <li key={att.id} className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="font-medium text-[13px] truncate">{att.name}</div>
                              <div className="text-[12px] text-gray-600">
                                {att.desc || <em>No description</em>}
                              </div>
                              <div className="text-[11px] text-gray-500">
                                {att.kind || "Other"} · {att.mime || "file"} · {att.addedAt || ""}
                              </div>
                            </div>
                            <div className="shrink-0 flex items-center gap-2">
                              <a
                                href={att.url}
                                target="_blank"
                                rel="noopener"
                                className="rounded border px-2 py-1 text-[12px] hover:bg-gray-50"
                                download={att.name}
                                title="Open/download"
                              >
                                Open
                              </a>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-gray-600 text-[13px]">No attachments yet.</p>
                    )}
                    <p className="mt-2 text-[11px] text-gray-500">
                      Tip: Upload from the left list under each contact; then edit descriptions here.
                    </p>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      className="rounded-lg bg-gray-900 text-white px-4 py-2 text-[13px] hover:bg-black"
                      onClick={handleSave}
                    >
                      Save
                    </button>
                    <button
                      className="rounded-lg border px-4 py-2 text-[13px] hover:bg-gray-50"
                      onClick={() => setSelectedId(null)}
                    >
                      Close
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right-side A–Z index */}
        <div className="hidden md:flex flex-col w-9 pr-2">
          <div className="sticky top-[96px] h-[calc(100vh-120px)]">
            <ul className="h-full grid content-between justify-items-center">
              {ALPHA.map((L) => {
                const disabled = !(groups[L]?.length);
                const isActive = activeLetter === L && !disabled;
                return (
                  <li key={L} className="leading-none">
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => !disabled && scrollTo(L)}
                      className={[
                        "w-6 h-6 rounded text-[10px] font-semibold transition flex items-center justify-center",
                        disabled ? "text-gray-300" : isActive ? "bg-gray-900 text-white shadow" : "text-gray-700 hover:bg-gray-100",
                      ].join(" ")}
                      title={disabled ? `${L} (no contacts)` : `Jump to ${L}`}
                    >
                      {L}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* Modal: Send an Attachment */}
      {sendOpen && draft && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Send an Attachment</h3>
              <button className="text-gray-500 hover:text-gray-700" onClick={() => setSendOpen(false)}>
                ✕
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 text-[14px]">
              <label className="text-sm">
                <span className="block text-gray-600">To (verify)</span>
                <input
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                  value={sendTo}
                  onChange={(e) => setSendTo(e.target.value)}
                />
              </label>

              <label className="text-sm">
                <span className="block text-gray-600">Attachment Type</span>
                <select
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                  value={sendKind}
                  onChange={(e) => setSendKind(e.target.value as any)}
                >
                  <option>Informational</option>
                  <option>Approval Letter</option>
                  <option>Legal Document</option>
                  <option>Other</option>
                </select>
              </label>

              <label className="text-sm">
                <span className="block text-gray-600">Email Template</span>
                <select
                  className="mt-1 w-full rounded-lg border px-3 py-2"
                  value={sendTemplate}
                  onChange={(e) => setSendTemplate(e.target.value)}
                >
                  {sendKind === "Informational" && (
                    <>
                      <option>Welcome</option>
                      <option>Buyer Guide</option>
                      <option>Seller Prep</option>
                    </>
                  )}
                  {sendKind === "Approval Letter" && (
                    <>
                      <option>Pre-Approval Request</option>
                      <option>Proof of Funds</option>
                    </>
                  )}
                  {sendKind === "Legal Document" && (
                    <>
                      <option>Agency Disclosure</option>
                      <option>Offer Instructions</option>
                    </>
                  )}
                  {sendKind === "Other" && <option>General Note</option>}
                </select>
              </label>

              <label className="text-sm">
                <span className="block text-gray-600">Choose an existing attachment (optional)</span>
                <select className="mt-1 w-full rounded-lg border px-3 py-2">
                  <option value="">(none)</option>
                  {(draft.attachments || []).map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
                onClick={() => setSendOpen(false)}
              >
                Cancel
              </button>
              <button className="rounded-lg bg-gray-900 text-white px-4 py-2 text-sm hover:bg-black">
                Send
              </button>
            </div>
            {/* TODO(API): POST /api/send-attachment ... */}
          </div>
        </div>
      )}
    </>
  );
}

/* ---------- small helpers ---------- */
function Input({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value?: string;
  onChange?: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="text-sm">
      <span className="block text-gray-600">{label}</span>
      <input
        className="mt-1 w-full rounded-lg border px-3 py-2"
        placeholder={placeholder}
        value={value ?? ""}
        onChange={(e) => onChange?.(e.target.value)}
      />
    </label>
  );
}
function TextArea({
  label,
  value,
  onChange,
  rows = 4,
  placeholder,
}: {
  label: string;
  value?: string;
  onChange?: (v: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <label className="text-sm">
      <span className="block text-gray-600">{label}</span>
      <textarea
        rows={rows}
        className="mt-1 w-full rounded-lg border px-3 py-2"
        placeholder={placeholder}
        value={value ?? ""}
        onChange={(e) => onChange?.(e.target.value)}
      />
    </label>
  );
}

function TagAdder({ onAdd }: { onAdd: (t: string) => void }) {
  const [val, setVal] = useState("");
  const commit = () => {
    const v = val.trim();
    if (v) onAdd(v);
    setVal("");
  };
  return (
    <div className="inline-flex items-center gap-2">
      <input
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          }
        }}
        className="h-7 rounded border px-2 text-xs"
        placeholder="Type tag & click out"
      />
      <button className="h-7 rounded border px-2 text-xs hover:bg-gray-50" type="button" onClick={commit}>
        Add
      </button>
    </div>
  );
}
 