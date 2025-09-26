// src/pages/Onboarding.tsx
import Shell from '../layout/Shell'
import MyAccountPage from './MyAccount'

export default function OnboardingPage() {
  return (
    <Shell>
      <div className="mx-auto max-w-5xl px-6 py-8">
        <h1 className="text-2xl font-bold">Welcome! Let’s finish your profile</h1>
        <p className="mt-1 text-sm text-gray-600">
          Complete the details below. These power your public profile and dashboard.
        </p>
      </div>
      {/* Reuse your existing account editor */}
      <MyAccountPage />
    </Shell>
  )
}
