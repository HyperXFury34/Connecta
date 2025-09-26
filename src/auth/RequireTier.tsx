// src/auth/RequireTier.tsx
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { can } from './roles';

export function RequireCapability({ capability, children }: { capability: Parameters<typeof can>[1]; children: JSX.Element }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!can(user.role, capability)) return <Navigate to="/no-access" replace />;
  return children;
}
