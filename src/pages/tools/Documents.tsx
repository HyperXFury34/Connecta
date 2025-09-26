import React from "react";
import Shell from "../../layout/Shell";

type Doc = { id:string; project:string; type:string; name:string; added:string; link:string };

const SAMPLE: Doc[] = [
  { id:"d1", project:"Westbrook Roof", type:"Receipt", name:"Roofing PO.pdf", added:"2026-09-12", link:"#"},
  { id:"d2", project:"Oakridge Kitchen", type:"Proof of Payment", name:"Deposit.pdf", added:"2026-09-14", link:"#"},
  { id:"d3", project:"Maple ADU", type:"Permit", name:"Permit-1234.pdf", added:"2026-09-10", link:"#"},
];

export default function Documents() {
  return (
    <>
      <div className="px-6 py-6 space-y-4">
        <h1 className="text-xl font-semibold">Documents</h1>
        <p className="text-sm text-gray-600">
          Browse project documents: receipts, proofs, permits, contracts, etc.
          {/* TODO(API):
             - GET /api/projects/:id/documents
             - Upload/download endpoints (multipart)
             - Tagging by type, project
          */}
        </p>

        <div className="rounded-2xl border bg-white p-4 overflow-auto">
          <table className="min-w-[680px] w-full text-sm">
            <thead className="text-left text-gray-600">
              <tr>
                <th className="py-2 pr-3">Project</th>
                <th className="py-2 pr-3">Type</th>
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Added</th>
                <th className="py-2 pr-3">Open</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {SAMPLE.map(d => (
                <tr key={d.id}>
                  <td className="py-2 pr-3">{d.project}</td>
                  <td className="py-2 pr-3">{d.type}</td>
                  <td className="py-2 pr-3">{d.name}</td>
                  <td className="py-2 pr-3">{d.added}</td>
                  <td className="py-2 pr-3"><a href={d.link} className="text-blue-600 hover:underline">Open</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
