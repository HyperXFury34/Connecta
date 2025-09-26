// src/pages/admin/TagsAdmin.tsx
import React, { useMemo, useState } from 'react'
import { useAppStore } from '../../State/appStore'

type UsageMap = Record<string, number>

function uniq(arr: string[]) {
  return Array.from(new Set(arr.map((t) => t.trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b))
}

export default function TagsAdmin() {
  // Pull contacts + members; we’ll compute “observed” tags from them.
  const contacts = useAppStore((s) => s.contacts)
  const members = useAppStore((s) => s.membersDirectory)

  // Master tag list persisted locally; independent from “observed” (so you can seed new tags).
  const [master, setMaster] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('tags.master')
      if (raw) return uniq(JSON.parse(raw))
    } catch {}
    // Seed from observed tags the first time
    const seen = new Set<string>()
    contacts.forEach((c) => (c.tags || []).forEach((t) => seen.add(t)))
    members.forEach((m) => (m.tags || []).forEach((t) => seen.add(t)))
    return uniq(Array.from(seen))
  })
  const persist = (list: string[]) => {
    setMaster(list)
    localStorage.setItem('tags.master', JSON.stringify(list))
  }

  // Search
  const [q, setQ] = useState('')

  // Observed tags + usage counts from store
  const usage: UsageMap = useMemo(() => {
    const map: UsageMap = {}
    const bump = (t?: string) => {
      if (!t) return
      map[t] = (map[t] || 0) + 1
    }
    contacts.forEach((c) => (c.tags || []).forEach(bump))
    members.forEach((m) => (m.tags || []).forEach(bump))
    return map
  }, [contacts, members])

  const observed = useMemo(() => uniq(Object.keys(usage)), [usage])

  // Show: union of master + observed, filtered
  const allTags = useMemo(() => {
    const union = uniq([...master, ...observed])
    const needle = q.trim().toLowerCase()
    return needle ? union.filter((t) => t.toLowerCase().includes(needle)) : union
  }, [master, observed, q])

  // Add tag
  const [newTag, setNewTag] = useState('')
  const addTag = () => {
    const t = newTag.trim()
    if (!t) return
    if (master.includes(t)) {
      alert('Tag already exists.')
      return
    }
    persist(uniq([...master, t]))
    setNewTag('')
  }

  // Inline rename
  const [editing, setEditing] = useState<string | null>(null)
  const [editVal, setEditVal] = useState('')
  const startEdit = (t: string) => {
    setEditing(t)
    setEditVal(t)
  }
  const cancelEdit = () => {
    setEditing(null)
    setEditVal('')
  }
  const saveEdit = (oldTag: string) => {
    const next = editVal.trim()
    if (!next || next === oldTag) {
      cancelEdit()
      return
    }
    // Update master list
    const m = uniq([...master.filter((x) => x !== oldTag), next])
    persist(m)
    // Propagate rename across contacts & members
    useAppStore.setState((s) => ({
      contacts: s.contacts.map((c) =>
        c.tags?.includes(oldTag)
          ? { ...c, tags: uniq([...(c.tags || []).filter((t) => t !== oldTag), next]) }
          : c
      ),
      membersDirectory: s.membersDirectory.map((mbr) =>
        mbr.tags?.includes(oldTag)
          ? { ...mbr, tags: uniq([...(mbr.tags || []).filter((t) => t !== oldTag), next]) }
          : mbr
      ),
    }))
    cancelEdit()
  }

  // Merge (A -> B)
  const [mergeFrom, setMergeFrom] = useState('')
  const [mergeTo, setMergeTo] = useState('')
  const doMerge = () => {
    const from = mergeFrom.trim()
    const to = mergeTo.trim()
    if (!from || !to) return
    if (from === to) return alert('Choose a different destination tag.')
    // Update master list (remove from, ensure to exists)
    const m = uniq([...master.filter((x) => x !== from), to])
    persist(m)
    // Propagate merge across contacts & members
    useAppStore.setState((s) => ({
      contacts: s.contacts.map((c) =>
        c.tags?.includes(from)
          ? { ...c, tags: uniq([...(c.tags || []).filter((t) => t !== from), to]) }
          : c
      ),
      membersDirectory: s.membersDirectory.map((mbr) =>
        mbr.tags?.includes(from)
          ? { ...mbr, tags: uniq([...(mbr.tags || []).filter((t) => t !== from), to]) }
          : mbr
      ),
    }))
    setMergeFrom('')
    setMergeTo('')
  }

  // Delete (from master; optionally strip from data)
  const removeTagEverywhere = (t: string) => {
    // Remove from master
    persist(master.filter((x) => x !== t))
    // Remove from data
    useAppStore.setState((s) => ({
      contacts: s.contacts.map((c) =>
        c.tags?.includes(t) ? { ...c, tags: (c.tags || []).filter((x) => x !== t) } : c
      ),
      membersDirectory: s.membersDirectory.map((mbr) =>
        mbr.tags?.includes(t) ? { ...mbr, tags: (mbr.tags || []).filter((x) => x !== t) } : mbr
      ),
    }))
  }

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold">Manage Tags</h1>
      <p className="text-sm text-gray-600">
        Create, rename, merge, and delete tags. Usage counts are computed from your contacts and the members directory.
      </p>

      {/* Create */}
      <div className="mt-4 flex gap-2">
        <input
          className="w-64 rounded border px-3 py-2 text-sm"
          placeholder="New tag…"
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTag()}
        />
        <button
          className="rounded bg-gray-900 text-white px-3 py-2 text-sm hover:bg-black"
          onClick={addTag}
        >
          Add Tag
        </button>

        <div className="ml-auto flex items-center gap-2">
          <input
            className="w-64 rounded border px-3 py-2 text-sm"
            placeholder="Search tags…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      {/* Merge */}
      <div className="mt-3 rounded-xl border bg-white p-4">
        <div className="text-sm font-medium mb-2">Merge Tags</div>
        <div className="flex items-center gap-2">
          <select
            className="rounded border px-2 py-1 text-sm"
            value={mergeFrom}
            onChange={(e) => setMergeFrom(e.target.value)}
          >
            <option value="">(from)</option>
            {uniq(allTags).map((t) => <option key={`from-${t}`} value={t}>{t}</option>)}
          </select>
          <span className="text-sm">→</span>
          <select
            className="rounded border px-2 py-1 text-sm"
            value={mergeTo}
            onChange={(e) => setMergeTo(e.target.value)}
          >
            <option value="">(to)</option>
            {uniq(allTags).map((t) => <option key={`to-${t}`} value={t}>{t}</option>)}
          </select>
          <button
            className="rounded border px-3 py-1.5 text-sm hover:bg-gray-50"
            onClick={doMerge}
            disabled={!mergeFrom || !mergeTo || mergeFrom === mergeTo}
          >
            Merge
          </button>
        </div>
        <p className="mt-2 text-xs text-gray-500">
          Merging replaces every occurrence of the <em>from</em> tag with the <em>to</em> tag across contacts and the members directory.
        </p>
      </div>

      {/* List */}
      <div className="mt-4 rounded-2xl border bg-white">
        <div className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-b px-4 py-2 text-[12px] font-medium text-gray-600">
          <div>Tag</div>
          <div className="text-right">Usage</div>
          <div className="text-right">Actions</div>
        </div>

        <ul className="divide-y">
          {allTags.map((t) => {
            const count = usage[t] || 0
            const isEditing = editing === t
            return (
              <li key={t} className="grid grid-cols-[1fr_auto_auto] items-center gap-3 px-4 py-2">
                <div className="min-w-0">
                  {!isEditing ? (
                    <div className="truncate">{t}</div>
                  ) : (
                    <input
                      className="w-full rounded border px-2 py-1 text-sm"
                      value={editVal}
                      onChange={(e) => setEditVal(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit(t)
                        if (e.key === 'Escape') cancelEdit()
                      }}
                      autoFocus
                    />
                  )}
                </div>
                <div className="text-right text-sm text-gray-600">{count}</div>
                <div className="flex justify-end gap-2">
                  {!isEditing ? (
                    <>
                      <button
                        className="rounded border px-2 py-1 text-xs hover:bg-gray-50"
                        onClick={() => startEdit(t)}
                      >
                        Rename
                      </button>
                      <button
                        className="rounded border px-2 py-1 text-xs hover:bg-gray-50"
                        onClick={() => {
                          if (confirm(`Delete tag “${t}”? This also removes it from any contacts/members.`)) {
                            removeTagEverywhere(t)
                          }
                        }}
                      >
                        Delete
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="rounded bg-gray-900 text-white px-2 py-1 text-xs hover:bg-black"
                        onClick={() => saveEdit(t)}
                      >
                        Save
                      </button>
                      <button
                        className="rounded border px-2 py-1 text-xs hover:bg-gray-50"
                        onClick={cancelEdit}
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </li>
            )
          })}

          {allTags.length === 0 && (
            <li className="px-4 py-6 text-sm text-gray-500">No tags yet. Add one above.</li>
          )}
        </ul>
      </div>

      <p className="mt-3 text-xs text-gray-500">
        Master tags are stored locally for now (no SQL). Renames/merges also update current contacts and the members directory in state.
      </p>
    </div>
  )
}
