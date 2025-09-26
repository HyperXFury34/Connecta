import { useAuth } from '../auth/AuthContext'
import { can } from '../auth/roles'

export function ProCTA() {
  const { user } = useAuth()
  const showReferral = user && can(user.role, 'hasReferralTools')

  return (
    <div className="flex gap-3">
      <a className="btn" href="/my/profile">Edit Profile</a>
      {showReferral && <a className="btn" href="/referrals">Referral Tools</a>}
    </div>
  )
}
