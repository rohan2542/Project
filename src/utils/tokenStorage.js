// Utility functions for token management
export const TokenStorage = {
  // Get the current access token
  getAccessToken: () => {
    try {
      return localStorage.getItem('nhostAccessToken')
    } catch (error) {
      console.error('Error getting access token:', error)
      return null
    }
  },

  // Get the current refresh token
  getRefreshToken: () => {
    try {
      return localStorage.getItem('nhostRefreshToken')
    } catch (error) {
      console.error('Error getting refresh token:', error)
      return null
    }
  },

  // Clear all tokens
  clearTokens: () => {
    try {
      localStorage.removeItem('nhostAccessToken')
      localStorage.removeItem('nhostRefreshToken')
    } catch (error) {
      console.error('Error clearing tokens:', error)
    }
  },

  // Check if user has valid tokens
  hasValidTokens: () => {
    const accessToken = TokenStorage.getAccessToken()
    const refreshToken = TokenStorage.getRefreshToken()
    return !!(accessToken && refreshToken)
  }
}