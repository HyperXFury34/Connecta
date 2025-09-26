import React from 'react'
import Shell from '../../layout/Shell'
import { useAppStore } from '../../State/appStore'

export default function PlaybooksAdmin() {
  const playbooks = useAppStore(s => s.playbooks)
  const setMode = useAppStore(s => s.setPlaybookMode)

  return (
    <>
      <div className="p-6">
        <h1 className="text-xl font-semibold">Playbooks</h1>
        <p className="text-sm text-gray-600">Toggle each playbook On / Off / Scheduled.</p>

        <div className="mt-4 rounded-2xl border bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left p-3">Title</th>
                <th className="text-left p-3">Role</th>
                <th className="text-left p-3">Mode</th>
              </tr>
            </thead>
            <tbody>
              {playbooks.map(pb => (
                <tr key={pb.id} className="border-b last:border-0">
                  <td className="p-3">{pb.title}</td>
                  <td className="p-3">{pb.role}</td>
                  <td className="p-3">
                    <select
                      className="rounded border px-2 py-1"
                      value={pb.mode}
                      onChange={(e)=>setMode(pb.id, e.target.value as any)}
                    >
                      <option value="on">On</option>
                      <option value="off">Off</option>
                      <option value="scheduled">Scheduled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
