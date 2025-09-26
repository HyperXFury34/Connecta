import React from 'react'
import Shell from '../../layout/Shell'
import { useAppStore, type PipelineStatus } from '../../State/appStore'

const STATUSES: PipelineStatus[] = ['Conversation','Appointments','Client','Under Contract','Sold','Nurture']

export default function PipelineAdmin() {
  const pipeline = useAppStore(s => s.pipeline)
  const update = useAppStore(s => s.updatePipelineItem)

  return (
    <>
      <div className="p-6">
        <h1 className="text-xl font-semibold">Pipeline</h1>
        <p className="text-sm text-gray-600">Drag & drop would be nice later; for now use the status menu.</p>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {STATUSES.map(st => (
            <section key={st} className="rounded-2xl border bg-white p-4">
              <h3 className="font-semibold mb-2">{st}</h3>
              {pipeline.filter(p=>p.status===st).length === 0 ? (
                <div className="text-sm text-gray-500">No items</div>
              ) : (
                <ul className="space-y-2">
                  {pipeline.filter(p=>p.status===st).map(item => (
                    <li key={item.id} className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-medium text-sm">{item.name}</div>
                        <div className="text-xs text-gray-500">{item.phone}</div>
                      </div>
                      <select
                        className="rounded border px-2 py-1 text-sm"
                        value={item.status}
                        onChange={(e)=>update(item.id, { status: e.target.value as PipelineStatus })}
                      >
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
    </>
  )
}
