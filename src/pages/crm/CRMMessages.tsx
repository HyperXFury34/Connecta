// src/pages/crm/CRMMessages.tsx
import React, { useMemo, useState } from 'react'
import Shell from '../../layout/Shell'
import { useAppStore, type Message } from '../../State/appStore'

function Section({ messages, title }: { messages: Message[]; title: string }) {
  const safe = Array.isArray(messages) ? messages : []
  return (
    <section className="rounded-2xl border bg-white p-4">
      <h3 className="font-semibold mb-2">{title}</h3>
      {safe.length === 0 ? (
        <div className="text-sm text-gray-500">Nothing yet.</div>
      ) : (
        <ul className="divide-y max-h-[300px] overflow-y-auto">
          {safe.map((m) => (
            <li key={m.id} className="py-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-medium text-sm truncate">{m.subject}</div>
                  <div className="text-xs text-gray-500">
                    {m.direction === 'in'
                      ? `From: ${m.from ?? 'Unknown'}`
                      : `To: ${(Array.isArray(m.to) ? m.to : []).join(', ')}`}
                    {' · '}
                    {m.date ? new Date(m.date).toLocaleString() : '—'}
                  </div>
                  <div className="text-xs mt-1 truncate">{m.body ?? ''}</div>
                  <div className="mt-1 flex gap-1 flex-wrap">
                    {(m.tags ?? []).map((t) => (
                      <span
                        key={t}
                        className="inline-block text-[10px] px-2 py-0.5 rounded-full border"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function CRMMessages() {
  // Safe defaults if store pieces aren’t present yet
  const messages = useAppStore((s: any) => s.messages ?? [])
  const send = useAppStore((s: any) => s.sendMessage ?? (() => {}))

  const received = useMemo(
    () =>
      (messages as Message[])
        .filter((m) => m?.direction === 'in')
        .sort((a, b) => (b?.date ?? '').localeCompare(a?.date ?? '')),
    [messages]
  )

  const sent = useMemo(
    () =>
      (messages as Message[])
        .filter((m) => m?.direction === 'out')
        .sort((a, b) => (b?.date ?? '').localeCompare(a?.date ?? '')),
    [messages]
  )

  // simple composer
  const [to, setTo] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')

  const handleSend = () => {
    const tos = to
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    if (tos.length === 0 || !subject.trim()) return
    // minimal payload the store handler expects
    send({
      from: 'you@yourapp.test',
      to: tos,
      subject,
      body,
      tags: ['external'],
    })
    setTo('')
    setSubject('')
    setBody('')
    alert('Message sent (mock).')
  }

  return (
    <Shell>
      <div className="p-6 space-y-6">
        <Section messages={received} title="Received (latest)" />

        <section className="rounded-2xl border bg-white p-4">
          <h3 className="font-semibold mb-2">Messages</h3>
          <p className="text-sm text-gray-600">
            Send on-demand messages to members, your network or external clients.
          </p>

          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <label>
              <span className="block text-gray-600">To (comma-separated)</span>
              <input
                className="mt-1 w-full rounded border px-3 py-2"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="email1@example.com, email2@example.com"
              />
            </label>
            <label>
              <span className="block text-gray-600">Subject</span>
              <input
                className="mt-1 w-full rounded border px-3 py-2"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject"
              />
            </label>
          </div>

          <label className="block text-sm mt-3">
            <span className="block text-gray-600">Body</span>
            <textarea
              rows={6}
              className="mt-1 w-full rounded border px-3 py-2"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your message…"
            />
          </label>

          <div className="mt-3 flex justify-end">
            <button
              className="rounded bg-gray-900 text-white px-4 py-2 text-sm hover:bg-black disabled:opacity-50"
              disabled={to.trim().length === 0 || subject.trim().length === 0}
              onClick={handleSend}
            >
              Send
            </button>
          </div>
        </section>

        <Section messages={sent} title="Sent" />
      </div>
    </Shell>
  )
}
