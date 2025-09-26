import { useEffect } from 'react'

export function SignUpModal({
  open,
  onClose,
  onVerified,
}: {
  open: boolean
  onClose: () => void
  onVerified: () => void
}) {
  useEffect(() => {
    if (!open) return
    // Could add focus trap here later
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-xl font-bold">Create your free Basic account</h2>
        <p className="mt-1 text-sm text-gray-600">
          Verify your email/phone to view your matches.
        </p>

        <form
          className="mt-4 space-y-3"
          onSubmit={(e) => { e.preventDefault(); onVerified(); }}
        >
          <input className="w-full rounded border px-3 py-2" placeholder="Email" required />
          <input className="w-full rounded border px-3 py-2" placeholder="Mobile (for code)" required />
          <button className="w-full rounded bg-blue-600 py-2 font-semibold text-white hover:bg-blue-700">
            Verify & Continue
          </button>
        </form>

        <button className="mt-3 text-sm text-gray-500 underline" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  )
}
