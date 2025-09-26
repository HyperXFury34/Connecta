import React, { useState } from 'react'
import { useAppStore, type Task } from '../State/appStore'

export default function TaskModal({ task, onClose }:{ task: Task; onClose: ()=>void }) {
  const updateTask = useAppStore(s => s.updateTask)
  const removeTask = useAppStore(s => s.removeTask)
  const [draft, setDraft] = useState<Task>({ ...task })

  const save = () => { updateTask(task.id, draft); onClose() }
  const mark = (status: Task['status']) => { updateTask(task.id, { status }); onClose() }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40" role="dialog" aria-modal="true">
      <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Task</h3>
          <button className="text-gray-500 hover:text-gray-700" onClick={onClose}>✕</button>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 text-sm">
          <label>
            <span className="block text-gray-600">Title</span>
            <input className="mt-1 w-full rounded-lg border px-3 py-2"
              value={draft.title}
              onChange={(e)=>setDraft({ ...draft, title: e.target.value })} />
          </label>
          <label>
            <span className="block text-gray-600">Due</span>
            <input type="date" className="mt-1 w-full rounded-lg border px-3 py-2"
              value={draft.due}
              onChange={(e)=>setDraft({ ...draft, due: e.target.value })} />
          </label>
          <label>
            <span className="block text-gray-600">Notes</span>
            <textarea rows={4} className="mt-1 w-full rounded-lg border px-3 py-2"
              value={draft.notes || ''}
              onChange={(e)=>setDraft({ ...draft, notes: e.target.value })} />
          </label>
          <label>
            <span className="block text-gray-600">Status</span>
            <select className="mt-1 w-full rounded-lg border px-3 py-2"
              value={draft.status}
              onChange={(e)=>setDraft({ ...draft, status: e.target.value as Task['status'] })}>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="snoozed">Snoozed</option>
            </select>
          </label>
        </div>

        <div className="mt-4 flex justify-between">
          <button className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50" onClick={()=>{ removeTask(task.id); onClose(); }}>
            Delete
          </button>
          <div className="flex gap-2">
            <button className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50" onClick={()=>mark('completed')}>Mark Completed</button>
            <button className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50" onClick={()=>mark('pending')}>Mark Pending</button>
            <button className="rounded-lg bg-gray-900 text-white px-4 py-2 text-sm hover:bg-black" onClick={save}>Save</button>
          </div>
        </div>
      </div>
    </div>
  )
}
