import React, { useState } from 'react'
import { useAppStore } from '../../State/appStore'
import Shell from '../../layout/Shell'
import TaskModal from '../../components/TaskModal'

export default function TasksPage() {
  const tasks = useAppStore(s => s.tasks)
  const addTask = useAppStore(s => s.addTask)
  const [openId, setOpenId] = useState<string|null>(null)

  const pending = tasks.filter(t => t.status !== 'completed')
  const completed = tasks.filter(t => t.status === 'completed')

  const [newTitle, setNewTitle] = useState('')
  const [newDue, setNewDue] = useState(new Date().toISOString().slice(0,10))

  return (
    <>
      <div className="p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">All Tasks</h1>
          <div className="flex items-center gap-2">
            <input className="rounded border px-2 py-1 text-sm" placeholder="New task title"
              value={newTitle} onChange={(e)=>setNewTitle(e.target.value)} />
            <input className="rounded border px-2 py-1 text-sm" type="date"
              value={newDue} onChange={(e)=>setNewDue(e.target.value)} />
            <button
              className="rounded bg-gray-900 text-white px-3 py-1 text-sm hover:bg-black"
              onClick={()=>{
                if (!newTitle.trim()) return;
                addTask({ title:newTitle.trim(), due:newDue, status:'pending' })
                setNewTitle('')
              }}>
              Add Task
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Section title="Pending / Snoozed">
            {pending.length === 0 ? <Empty /> :
              <ul className="divide-y">
                {pending.map(t => (
                  <li key={t.id} className="py-2 flex items-center justify-between">
                    <button className="text-left underline" onClick={()=>setOpenId(t.id)}>{t.title}</button>
                    <span className="text-xs text-gray-500">{t.due}</span>
                  </li>
                ))}
              </ul>}
          </Section>

          <Section title="Completed">
            {completed.length === 0 ? <Empty /> :
              <ul className="divide-y opacity-80">
                {completed.map(t => (
                  <li key={t.id} className="py-2 flex items-center justify-between">
                    <button className="text-left line-through" onClick={()=>setOpenId(t.id)}>{t.title}</button>
                    <span className="text-xs text-gray-500">{t.due}</span>
                  </li>
                ))}
              </ul>}
          </Section>
        </div>
      </div>

      {openId && (() => {
        const task = tasks.find(x => x.id===openId)
        return task ? <TaskModal task={task} onClose={()=>setOpenId(null)} /> : null
      })()}
    </>
  )
}

function Section({ title, children }:{ title:string; children:React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-white p-4">
      <h3 className="font-semibold mb-2">{title}</h3>
      {children}
    </section>
  )
}
function Empty(){ return <div className="text-sm text-gray-500">Nothing here.</div> }
