// src/pages/CRM.tsx
import Shell from '../layout/Shell'
import { useAuth } from '../auth/AuthContext'
import { can } from '../auth/roles'

export default function CRMPage() {
  const { user } = useAuth()
  if (!user || !can(user.role, 'hasProProfile')) {
    return (
      <Shell>
        <div className="p-8">
          <h1 className="text-xl font-semibold text-red-600">No access</h1>
          <p className="mt-2 text-gray-600">CRM is available to Business, Premium, and Enterprise members.</p>
          <a href="/" className="mt-4 inline-block rounded bg-gray-900 px-4 py-2 text-white">Go Home</a>
        </div>
      </Shell>
    )
  }

  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-6 py-8">
        <h1 className="text-2xl font-bold">CRM</h1>
        <p className="text-sm text-gray-600">Prototype placeholders</p>

        <section className="mt-6 grid gap-4 lg:grid-cols-2">
          <Card title="Referring out (network)">
            <p className="text-sm text-gray-700">
              Placeholder for listing professionals you recommend (both {`members`} and personal network).
            </p>
          </Card>

          <Card title="Build a contact list by service/trade">
            <p className="text-sm text-gray-700">
              Placeholder for filters to create contact lists by trade, either “people I know” or “members in general”.
            </p>
          </Card>
        </section>

        <section className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card title="Client contact cadence">
            <p className="text-sm text-gray-700">
              Placeholder for “last contacted on MMM DD, YYYY” with quick actions to email/text groups.
            </p>
          </Card>

          <Card title="Seasonal / holiday nudge">
            <p className="text-sm text-gray-700">
              Placeholder for “Next holiday is …” and suggestions like “send a greeting” or “home care tips for upcoming season”.
            </p>
          </Card>
        </section>
      </div>
    </Shell>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-white p-4">
      <h3 className="font-semibold">{title}</h3>
      <div className="mt-3">{children}</div>
    </div>
  )
}
