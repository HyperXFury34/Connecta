import Shell from '../layout/Shell'

export default function PostProjectDevPage() {
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-2xl font-bold">Post a project (in dev)</h1>
        <p className="mt-2 text-gray-700">
          This page is for visitors who aren’t logged in yet. Once the authenticated flow is ready,
          this route will redirect to the full project posting experience.
        </p>
      </div>
    </Shell>
  )
}
