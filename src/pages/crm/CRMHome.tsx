// src/pages/crm/CRMHome.tsx
import Shell from '../../layout/Shell'

export default function CRMHome() {
  return (
    <Shell>
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">CRM</h1>
          <div className="text-sm text-gray-600">All tools to manage your relationships.</div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Tile title="Network" href="/crm/network" desc="Connect with other members. See invites and suggestions." />
          <Tile title="Invites" href="/crm/invites" desc="Invite clients or pros to join your network/platform." />
          <Tile title="Referrals" href="/crm/referrals" desc="Refer connected pros to clients and track compliance." />
          <Tile title="Messages" href="/crm/messages" desc="Send messages to members, network, or external clients." />
          <Tile title="Contacts" href="/crm/contacts" desc="Your private contact list and last-touch info." />
          <Tile title="Upload Contacts" href="/crm/upload-contacts" desc="Bulk import CSV into your private contacts." />
        </div>
      </div>
    </Shell>
  )
}

function Tile({ title, desc, href }: { title: string; desc: string; href: string }) {
  return (
    <a href={href} className="rounded-2xl border bg-white p-5 hover:bg-gray-50 block">
      <div className="font-semibold">{title}</div>
      <p className="mt-1 text-sm text-gray-600">{desc}</p>
    </a>
  )
}
