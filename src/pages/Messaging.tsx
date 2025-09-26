import React, { useEffect, useState } from "react";
import Shell from "../layout/Shell";
import { api } from "../lib/api";

type Msg = { id:string; contact_id:string; direction:"in"|"out"; channel:string; subject?:string; body:string; sent_at:string };
type Thread = { contact_id:string; contact_name:string; items: Msg[] };

export default function Messaging() {
  const [threads, setThreads] = useState<Thread[]>([]);

  const load = async () => {
    // For demo: fetch all contacts then for each fetch messages
    const contacts = await api.get("/contacts");
    const out: Thread[] = [];
    for (const c of contacts) {
      const items = await api.get(`/messages/by-contact/${c.id}`);
      if (items.length) out.push({ contact_id: c.id, contact_name: c.name, items });
    }
    setThreads(out);
  };

  useEffect(()=>{ load(); },[]);

  return (
    <Shell>
      <div className="px-6 py-6 space-y-4">
        <h1 className="text-xl font-semibold">Messaging</h1>
        {threads.length === 0 ? (
          <p className="text-gray-600">No messages yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {threads.map(t => (
              <div key={t.contact_id} className="rounded-2xl border bg-white p-4">
                <div className="font-semibold">{t.contact_name}</div>
                <div className="mt-2 space-y-2 max-h-64 overflow-auto">
                  {t.items.map(m => (
                    <div key={m.id} className="text-sm">
                      <div className="text-[11px] text-gray-500">{m.sent_at} — {m.channel} — {m.direction}</div>
                      {m.subject && <div className="font-medium">{m.subject}</div>}
                      <div className="whitespace-pre-wrap">{m.body}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}
