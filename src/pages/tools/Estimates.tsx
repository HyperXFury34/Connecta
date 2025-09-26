import React, { useState } from "react";
import Shell from "../../layout/Shell";

type Est = {
  id: string;
  project: string;
  client: string;
  status: "Waiting Response" | "Needs Action" | "Approved" | "Declined";
  amount: number;
  link: string; // sample proposal link
};

const SAMPLE: Est[] = [
  { id:"e1", project:"Westbrook Roof", client:"Taylor",  status:"Waiting Response", amount:18500, link:"#"},
  { id:"e2", project:"Oakridge Kitchen", client:"Alvarez",status:"Needs Action",    amount:42000, link:"#"},
  { id:"e3", project:"Maple ADU",       client:"Nguyen", status:"Waiting Response", amount:98000, link:"#"},
  { id:"e4", project:"Deck Rebuild",    client:"Harris", status:"Approved",         amount:14500, link:"#"},
];

export default function Estimates() {
  const [rows, setRows] = useState<Est[]>(SAMPLE);

  return (
    <>
      <div className="px-6 py-6 space-y-4">
        <h1 className="text-xl font-semibold">Estimates / Proposals</h1>
        <p className="text-sm text-gray-600">
          Track proposal status and share links with clients.
          {/* TODO(API):
             - GET /api/estimates
             - POST /api/estimates
             - PATCH /api/estimates/:id
             - Link generation or PDF upload
          */}
        </p>

        <div className="rounded-2xl border bg-white p-4 overflow-auto">
          <table className="min-w-[720px] w-full text-sm">
            <thead className="text-left text-gray-600">
              <tr>
                <th className="py-2 pr-3">Project</th>
                <th className="py-2 pr-3">Client</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Amount</th>
                <th className="py-2 pr-3">Proposal</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map(r => (
                <tr key={r.id}>
                  <td className="py-2 pr-3">{r.project}</td>
                  <td className="py-2 pr-3">{r.client}</td>
                  <td className="py-2 pr-3">
                    <span className={`rounded-full px-2 py-0.5 border ${r.status === "Waiting Response" ? "bg-yellow-50" : r.status === "Needs Action" ? "bg-red-50" : r.status === "Approved" ? "bg-green-50" : "bg-gray-50"}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="py-2 pr-3">${r.amount.toLocaleString()}</td>
                  <td className="py-2 pr-3">
                    <a href={r.link} className="text-blue-600 hover:underline">View Sample</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
