// src/components/MessageModal.tsx
import React, { useState } from "react";

export default function MessageModal({
  contact,
  onClose,
  onSend
}: {
  contact: { id: string; name: string; email?: string; phone?: string };
  onClose: ()=>void;
  onSend: (p: { channel: "email"|"sms"; subject?: string; body: string })=>void;
}) {
  const [channel, setChannel] = useState<"email"|"sms">("email");
  const [subject, setSubject] = useState(`Hello ${contact.name}`);
  const [body, setBody] = useState("");

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="w-[520px] rounded-xl bg-white p-4 shadow">
        <h4 className="font-semibold mb-2">Message {contact.name}</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label className="block text-sm">Channel</label>
            <select className="w-full rounded border px-2 py-1" value={channel} onChange={(e)=>setChannel(e.target.value as any)}>
              <option value="email">Email</option>
              <option value="sms">SMS</option>
            </select>
          </div>
          {channel === "email" && (
            <div>
              <label className="block text-sm">Subject</label>
              <input className="w-full rounded border px-2 py-1" value={subject} onChange={(e)=>setSubject(e.target.value)}/>
            </div>
          )}
        </div>
        <div className="mt-2">
          <label className="block text-sm">Body</label>
          <textarea className="w-full rounded border px-2 py-1" rows={6} value={body} onChange={(e)=>setBody(e.target.value)}/>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <button className="rounded bg-gray-900 text-white px-3 py-1.5 text-[13px]" onClick={()=>onSend({ channel, subject, body })}>
            Send
          </button>
          <button className="ml-auto text-[13px]" onClick={onClose}>Cancel</button>
        </div>
        {/* TODO(EMAIL/SMS provider): plug-in when ready. Back-end currently stores the message and is ready to call an external API. */}
      </div>
    </div>
  );
}
