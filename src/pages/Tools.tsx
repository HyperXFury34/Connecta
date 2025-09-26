// src/pages/Tools.tsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Shell from "../layout/Shell";

type RoleOpt = "Realtor" | "General Contractor" | "Business Owner";

export default function Tools() {
  const [role, setRole] = useState<RoleOpt>((localStorage.getItem("role.pref") as RoleOpt) || "General Contractor");
  useEffect(() => {
    const onChange = (e: any) => setRole(e.detail as RoleOpt);
    window.addEventListener("role.changed", onChange as any);
    return () => window.removeEventListener("role.changed", onChange as any);
  }, []);

  const Card = ({ to, icon, label, desc }: { to: string; icon: string; label: string; desc: string }) => (
    <Link to={to} className="rounded-2xl border bg-white p-4 hover:shadow transition">
      <div className="text-3xl mb-2">{icon}</div>
      <div className="font-semibold">{label}</div>
      <div className="text-sm text-gray-600">{desc}</div>
    </Link>
  );

  return (
    <>
      <div className="px-6 py-6 space-y-4">
        <h1 className="text-xl font-semibold">Tools</h1>
        {role === "General Contractor" ? (
          <>
            <p className="text-gray-600">Quick access to your GC toolkit.</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card to="/tools/inventory" icon="📦" label="Inventory" desc="Track stock, costs & reorders" />
              <Card to="/tools/estimates" icon="🧾" label="Estimates/Proposals" desc="Price, status & proposals" />
              <Card to="/tools/documents" icon="📁" label="Documents" desc="Project files, receipts, proofs" />
              <Card to="/tools/calendar" icon="🗓️" label="Calendar" desc="Scheduling (API pending)" />
            </div>
          </>
        ) : (
          <>
            <p className="text-gray-600">
              Tools for <span className="font-medium">{role}</span> are not configured yet. Switch to <em>General Contractor</em> in the left Role selector to view the GC toolbox.
            </p>
          </>
        )}
      </div>
    </>
  );
}
