// src/components/SidebarNav.tsx
import React, { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAppStore, type RoleOpt } from "../State/appStore";

/** Leaf or Node */
type Leaf = { to: string; label: string; requires?: "GC" | "REALTOR" | "INVESTOR" | "LENDER" };
type Node = { label: string; children: Array<Leaf | Node> };
type Item = Leaf | Node;
const isLeaf = (i: Item): i is Leaf => (i as any).to !== undefined;

export default function SidebarNav() {
  const { pathname } = useLocation(); // ✅ declared once
  const rolePref = useAppStore((s) => s.rolePref);
  const currentUser = useAppStore((s) => s.currentUser);
  const setRolePref = useAppStore((s) => s.setRolePref);

  const roleOptions: RoleOpt[] = useMemo(
    () => ["ALL_ROLES", ...currentUser.roles],
    [currentUser.roles]
  );

  const NAV_BASE: Item[] = [
    { to: "/dashboard", label: "Dashboard" },

    {
      label: "Leads & Contacts",
      children: [
        { to: "/leads", label: "Leads & Contacts" },
        { to: "/refer", label: "Refer" },
        { to: "/crm/messages", label: "Communications" },
      ],
    },

    {
      label: "Tools",
      children: [
        { to: "/tools", label: "Overview" },
        { to: "/tools/tasks", label: "Tasks" },
        { to: "/tools/pipeline", label: "Pipeline" },
        { to: "/tools/playbooks", label: "Playbooks" },

        {
          label: "Listings",
          children: [
            { to: "/tools/listings", label: "My Listings", requires: "REALTOR" },
            { to: "/tools/admin/listings", label: "Listings Admin", requires: "REALTOR" },
          ],
        },

        { to: "/tools/inventory", label: "Inventory", requires: "GC" },
        { to: "/tools/estimates", label: "Estimates/Proposals", requires: "GC" },
        { to: "/tools/documents", label: "Documents" },
        { to: "/tools/calendar", label: "Calendar" },
        { to: "/marketing/social", label: "Social Marketing" },
      ],
    },

    {
      label: "Admin",
      children: [
        { to: "/dashboard/account", label: "Profile & Settings" },
        { to: "/admin/tags", label: "Manage Tags" },
        {
          label: "Manage Templates",
          children: [
            { to: "/admin/templates/email", label: "Email Templates" },
            { to: "/admin/templates/marketing", label: "Marketing Templates" },
            { to: "/admin/templates/playbooks", label: "Playbook Templates" },
          ],
        },
        {
          label: "Manage Docs",
          children: [
            { to: "/admin/docs/legal", label: "Legal" },
            { to: "/admin/docs/contacts", label: "Contacts" },
            { to: "/admin/docs/invoices", label: "Invoices" },
            { to: "/admin/docs/receipts", label: "Receipts" },
            { to: "/admin/docs/contracts", label: "Contracts" },
            { to: "/admin/docs/certifications", label: "Certifications" },
          ],
        },
      ],
    },
  ];

  const userHas = (r: Exclude<RoleOpt, "ALL_ROLES">) =>
    currentUser.roles.includes(r);

  const allowedByRole = (leaf: Leaf) => {
    if (!leaf.requires) return true;
    if (leaf.requires === "GC")
      return rolePref === "General Contractor" || (rolePref === "ALL_ROLES" && userHas("General Contractor"));
    if (leaf.requires === "REALTOR")
      return rolePref === "Realtor" || (rolePref === "ALL_ROLES" && userHas("Realtor"));
    if (leaf.requires === "INVESTOR")
      return rolePref === "Real Estate Investor" || (rolePref === "ALL_ROLES" && userHas("Real Estate Investor"));
    if (leaf.requires === "LENDER")
      return rolePref === "Lender" || (rolePref === "ALL_ROLES" && userHas("Lender"));
    return true;
  };

  const NAV: Item[] = useMemo(() => {
    const filter = (items: Item[]): Item[] =>
      items.flatMap((it) => {
        if (isLeaf(it)) return allowedByRole(it) ? [it] : [];
        const kids = filter(it.children);
        return kids.length ? [{ ...it, children: kids }] : [];
      });
    return filter(NAV_BASE);
  }, [rolePref, currentUser.roles.join(",")]);

  type OpenMap = Record<string, boolean>;
  const [open, setOpen] = useState<OpenMap>(() => {
    try {
      return JSON.parse(localStorage.getItem("nav.open") || "{}");
    } catch {
      return {};
    }
  });
  const saveOpen = (next: OpenMap) => {
    localStorage.setItem("nav.open", JSON.stringify(next));
    setOpen(next);
  };

  const toggle = (key: string, level: number) => {
    const next: OpenMap = { ...open, [key]: !open[key] };
    if (level === 1 && next[key]) {
      Object.keys(next).forEach((k) => {
        if (k !== key && k.split(" / ").length === 1) next[k] = false;
      });
    }
    saveOpen(next);
  };

  useEffect(() => {
    const auto: OpenMap = {};
    const walk = (items: Item[], path: string[] = []) => {
      for (const it of items) {
        if (isLeaf(it)) {
          if (pathname === "/" ? it.to === "/" : pathname.startsWith(it.to)) {
            for (let i = 1; i <= path.length; i++) {
              auto[path.slice(0, i).join(" / ")] = true;
            }
          }
        } else {
          walk(it.children, [...path, it.label]);
        }
      }
    };
    walk(NAV);

    const cleaned: OpenMap = {};
    const topKeys = Object.keys(auto).filter((k) => k.split(" / ").length === 1);
    const openTop = topKeys[0];
    if (openTop) cleaned[openTop] = true;
    Object.keys(auto).forEach((k) => {
      if (k === openTop || k.startsWith(openTop + " / ")) cleaned[k] = true;
    });
    saveOpen(cleaned);
  }, [pathname, JSON.stringify(NAV)]);

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-56 shrink-0 border-r bg-white/80 backdrop-blur" aria-label="Sidebar">
      <div className="px-3 py-2 border-b">
        <label className="block text-[10px] text-gray-600 mb-1">Role</label>
        <select
          className="w-full rounded border px-2 py-1 text-[12px]"
          value={rolePref}
          onChange={(e) => setRolePref(e.target.value as RoleOpt)}
          title="Global Role Selector"
        >
          {roleOptions.map((r) => (
            <option key={r} value={r}>
              {r === "ALL_ROLES" ? "All Roles" : r}
            </option>
          ))}
        </select>
      </div>

      <nav className="flex-1 overflow-y-auto py-2 px-2">
        <Tree items={NAV} open={open} onToggle={toggle} />
      </nav>
    </aside>
  );
}

function Tree({
  items,
  open,
  onToggle,
  path = [] as string[],
}: {
  items: Item[];
  open: Record<string, boolean>;
  onToggle: (key: string, level: number) => void;
  path?: string[];
}) {
  return (
    <ul className={path.length ? "mt-0.5 ml-5 space-y-0.5" : "space-y-0.5"}>
      {items.map((it) => {
        if (isLeaf(it)) {
          return (
            <li key={(it as Leaf).to}>
              <NavLink
                to={(it as Leaf).to}
                end
                className={({ isActive }) =>
                  [
                    "group flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] transition",
                    isActive ? "bg-gray-900 text-white" : "text-gray-800 hover:bg-gray-100",
                  ].join(" ")
                }
              >
                <span className="flex-1 truncate">{(it as Leaf).label}</span>
                <span className="opacity-0 group-hover:opacity-100 transition">›</span>
              </NavLink>
            </li>
          );
        }

        const key = [...path, (it as Node).label].join(" / ");
        const opened = !!open[key];

        return (
          <li key={key}>
            <button
              type="button"
              onClick={() => onToggle(key, path.length + 1)}
              className={[
                "w-full group flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] transition",
                opened ? "bg-gray-100 text-gray-900" : "text-gray-800 hover:bg-gray-100",
              ].join(" ")}
              aria-expanded={opened}
            >
              <span className="flex-1 text-left truncate">{(it as Node).label}</span>
              <span className={["transition-transform", opened ? "rotate-90" : "rotate-0"].join(" ")}>›</span>
            </button>

            <div className={opened ? "block" : "hidden"}>
              <Tree
                items={(it as Node).children}
                open={open}
                onToggle={onToggle}
                path={[...path, (it as Node).label]}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
