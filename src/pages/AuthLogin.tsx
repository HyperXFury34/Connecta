// src/pages/AuthLogin.tsx
import { useEffect } from 'react'

export default function AuthLogin() {
  useEffect(() => {
    window.location.replace('/?auth=login')
  }, [])
  return null
}
