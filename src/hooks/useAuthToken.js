import { useEffect, useState } from 'react'
import { useAuthenticationStatus } from '@nhost/react'
import { nhost } from '../config/nhost'

export function useAuthToken() {
  const [token, setToken] = useState(null)
  const { isAuthenticated } = useAuthenticationStatus()

  useEffect(() => {
    if (isAuthenticated) {
      const currentToken = nhost.auth.getAccessToken()
      setToken(currentToken)
      
      // Set up token refresh listener
      const unsubscribe = nhost.auth.onTokenChanged((session) => {
        if (session?.accessToken) {
          setToken(session.accessToken)
        } else {
          setToken(null)
        }
      })

      return unsubscribe
    } else {
      setToken(null)
    }
  }, [isAuthenticated])

  return token
}