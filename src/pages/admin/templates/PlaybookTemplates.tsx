import React, { useState } from "react";

type Template = {
  id: number;
  role: string;
  title: string;
  body: string;
};

export default function PlaybookTemplates() {
  const [templates] = useState<Template[]>([
    { id: 1, role: "Realtor", title: "Open House Playbook", body: "Steps for hosting an open house…" },
    { id: 2, role: "General Contractor", title: "Pre-Construction Checklist", body: "Verify permits, confirm subcontractors…" },
  ]);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold mb-6">Playbook Templates</h1>
      <ul className="space-y-4">
        {templates.map((tpl) => (
          <li key={tpl.id} className="border rounded-lg p-4 bg-white shadow">
            <h2 className="font-semibold">{tpl.title} <span className="text-sm text-gray-500">({tpl.role})</span></h2>
            <p className="text-gray-700 mt-2">{tpl.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
