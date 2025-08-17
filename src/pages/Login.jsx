import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useSignInEmailPassword, useAuthenticationStatus } from '@nhost/react'
import { apolloClient } from '../config/apollo'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { isAuthenticated } = useAuthenticationStatus()
  
  const {
    signInEmailPassword,
    isLoading,
    isSuccess,
    needsEmailVerification,
    isError,
    error
  } = useSignInEmailPassword()

  if (isAuthenticated) {
    return <Navigate to="/chats" replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
    await signInEmailPassword(email, password)
      
      // Refetch all queries after successful login to ensure fresh data
      if (isSuccess) {
        await apolloClient.refetchQueries({
          include: 'active'
        })
      }
    } catch (error) {
      console.error('Login error:', error)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <i className="bi bi-chat-heart-fill display-4 mb-3"></i>
          <h2 className="mb-0">Welcome Back!</h2>
          <p className="mb-0 opacity-75">Sign in to continue your conversations</p>
        </div>
        
        <div className="p-4">
          {isError && (
            <div className="alert alert-danger d-flex align-items-center mb-4">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {error?.message || 'An error occurred'}
            </div>
          )}
          
          {needsEmailVerification && (
            <div className="alert alert-warning d-flex align-items-center mb-4">
              <i className="bi bi-envelope-check me-2"></i>
              Please check your email and verify your account.
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="email" className="form-label fw-semibold">
                <i className="bi bi-envelope me-2"></i>
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-control"
                placeholder="Enter your email address"
              />
            </div>
            
            <div className="mb-4">
              <label htmlFor="password" className="form-label fw-semibold">
                <i className="bi bi-lock me-2"></i>
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-control"
                placeholder="Enter your password"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-gradient-primary w-100 mb-3"
            >
              {isLoading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Signing in...
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right me-2"></i>
                  Sign In
                </>
              )}
            </button>

            <div className="text-center">
              <p className="text-muted mb-0">
                Don't have an account?{' '}
                <Link to="/signup" className="text-decoration-none fw-semibold">
                  Sign up here
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}