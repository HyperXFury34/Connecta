import React, { useMemo, useState } from "react";
import Shell from "../../layout/Shell";

type Item = {
  id: string;
  name: string;
  sku?: string;
  vendor?: string;
  qty: number;
  reorderPoint: number;
  unitCost: number; // USD
  leadDays?: number;
};

const SAMPLE: Item[] = [
  { id: "i1", name: "2x4 Stud 8ft", sku: "LUM-2x4-8", vendor: "ABC Lumber", qty: 120, reorderPoint: 80, unitCost: 3.45, leadDays: 3 },
  { id: "i2", name: "Roof Shingles — Architectural", sku: "ROOF-ARCH", vendor: "RoofCo", qty: 45, reorderPoint: 50, unitCost: 34.0, leadDays: 7 },
  { id: "i3", name: "Drywall 1/2\"", sku: "DRY-12", vendor: "BuildMart", qty: 75, reorderPoint: 60, unitCost: 11.25, leadDays: 5 },
];

export default function Inventory() {
  const [rows, setRows] = useState<Item[]>(SAMPLE);
  const low = useMemo(() => rows.filter(r => r.qty <= r.reorderPoint), [rows]);

  const update = (id: string, patch: Partial<Item>) =>
    setRows(prev => prev.map(r => (r.id === id ? { ...r, ...patch } : r)));

  const add = () => setRows(prev => [
    ...prev,
    { id: `i-${Math.random().toString(36).slice(2,7)}`, name: "New Item", qty: 0, reorderPoint: 0, unitCost: 0 },
  ]);

  const totalValue = rows.reduce((sum, r) => sum + r.qty * r.unitCost, 0);
  const estReplacementCost = (r: Item) => (r.reorderPoint + 1) * r.unitCost;

  return (
    <>
      <div className="px-6 py-6 space-y-4">
        <h1 className="text-xl font-semibold">Inventory</h1>
        <p className="text-sm text-gray-600">
          Track stock, costs, reorder points, and estimate replacements.{" "}
          <span className="text-gray-500">
            {/* TODO(API Vendor Portal):
               - GET /api/inventory
               - PATCH /api/inventory/:id
               - POST /api/inventory/:id/order {qty}
               - Vendor connector: pull price/lead-times; place orders
               - Use src/lib/api.ts
            */}
            (API: vendor portal integration pending)
          </span>
        </p>

        <div className="rounded-2xl border bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm text-gray-600">Total On-Hand Value: <span className="font-medium">${totalValue.toFixed(2)}</span></div>
            <button className="rounded border px-3 py-1.5 text-sm hover:bg-gray-50" onClick={add}>Add Item</button>
          </div>

          <div className="overflow-auto">
            <table className="min-w-[720px] w-full text-sm">
              <thead className="text-left text-gray-600">
                <tr>
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">SKU</th>
                  <th className="py-2 pr-3">Vendor</th>
                  <th className="py-2 pr-3">Qty</th>
                  <th className="py-2 pr-3">Reorder @</th>
                  <th className="py-2 pr-3">Unit Cost</th>
                  <th className="py-2 pr-3">Lead (days)</th>
                  <th className="py-2 pr-3">Est. Replacement Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.map(r => (
                  <tr key={r.id} className={r.qty <= r.reorderPoint ? "bg-red-50/40" : ""}>
                    <td className="py-2 pr-3">
                      <input className="w-full rounded border px-2 py-1" value={r.name} onChange={(e)=>update(r.id,{name:e.target.value})}/>
                    </td>
                    <td className="py-2 pr-3">
                      <input className="w-full rounded border px-2 py-1" value={r.sku || ""} onChange={(e)=>update(r.id,{sku:e.target.value})}/>
                    </td>
                    <td className="py-2 pr-3">
                      <input className="w-full rounded border px-2 py-1" value={r.vendor || ""} onChange={(e)=>update(r.id,{vendor:e.target.value})}/>
                    </td>
                    <td className="py-2 pr-3">
                      <input type="number" className="w-24 rounded border px-2 py-1" value={r.qty} onChange={(e)=>update(r.id,{qty:Number(e.target.value||0)})}/>
                    </td>
                    <td className="py-2 pr-3">
                      <input type="number" className="w-24 rounded border px-2 py-1" value={r.reorderPoint} onChange={(e)=>update(r.id,{reorderPoint:Number(e.target.value||0)})}/>
                    </td>
                    <td className="py-2 pr-3">
                      <input type="number" step="0.01" className="w-28 rounded border px-2 py-1" value={r.unitCost} onChange={(e)=>update(r.id,{unitCost:Number(e.target.value||0)})}/>
                    </td>
                    <td className="py-2 pr-3">
                      <input type="number" className="w-24 rounded border px-2 py-1" value={r.leadDays || 0} onChange={(e)=>update(r.id,{leadDays:Number(e.target.value||0)})}/>
                    </td>
                    <td className="py-2 pr-3">${estReplacementCost(r).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {low.length > 0 && (
            <div className="mt-3 text-sm">
              <span className="font-medium">Low stock:</span>{" "}
              {low.map(l => l.name).join(", ")}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
