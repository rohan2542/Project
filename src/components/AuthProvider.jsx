import { useEffect } from 'react'
import { useAuthenticationStatus } from '@nhost/react'
import { apolloClient } from '../config/apollo'

export default function AuthProvider({ children }) {
  const { isAuthenticated } = useAuthenticationStatus()

  useEffect(() => {
    // Clear Apollo cache when authentication status changes
    if (!isAuthenticated) {
      apolloClient.clearStore()
    }
  }, [isAuthenticated])

  return children
}