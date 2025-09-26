// src/pages/AuthRegister.tsx
import { useEffect } from 'react'

export default function AuthRegister() {
  useEffect(() => {
    window.location.replace('/?auth=register')
  }, [])
  return null
}
