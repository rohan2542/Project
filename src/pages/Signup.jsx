import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useSignUpEmailPassword, useAuthenticationStatus } from '@nhost/react'

export default function Signup() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { isAuthenticated } = useAuthenticationStatus()
  
  const {
    signUpEmailPassword,
    isLoading,
    isSuccess,
    needsEmailVerification,
    isError,
    error
  } = useSignUpEmailPassword()

  if (isAuthenticated) {
    return <Navigate to="/chats" replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    await signUpEmailPassword(email, password)
  }

  if (isSuccess) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <i className="bi bi-check-circle-fill display-4 mb-3"></i>
            <h2 className="mb-0">Account Created!</h2>
            <p className="mb-0 opacity-75">Welcome to ChatBot Pro</p>
          </div>
          
          <div className="p-4 text-center">
            <div className="alert alert-success d-flex align-items-center mb-4">
              <i className="bi bi-check-circle-fill me-2"></i>
              {needsEmailVerification 
                ? 'Please check your email and verify your account before signing in.'
                : 'Your account has been created successfully!'
              }
            </div>
            
            <Link to="/login" className="btn btn-gradient-primary">
              <i className="bi bi-box-arrow-in-right me-2"></i>
              Go to Sign In
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <i className="bi bi-person-plus-fill display-4 mb-3"></i>
          <h2 className="mb-0">Join ChatBot Pro</h2>
          <p className="mb-0 opacity-75">Create your account to get started</p>
        </div>
        
        <div className="p-4">
          {isError && (
            <div className="alert alert-danger d-flex align-items-center mb-4">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {error?.message || 'An error occurred'}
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
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-control"
                placeholder="Enter your password (min. 6 characters)"
              />
              <div className="form-text">
                <i className="bi bi-info-circle me-1"></i>
                Password must be at least 6 characters long
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-gradient-primary w-100 mb-3"
            >
              {isLoading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Creating account...
                </>
              ) : (
                <>
                  <i className="bi bi-person-check me-2"></i>
                  Create Account
                </>
              )}
            </button>

            <div className="text-center">
              <p className="text-muted mb-0">
                Already have an account?{' '}
                <Link to="/login" className="text-decoration-none fw-semibold">
                  Sign in here
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}