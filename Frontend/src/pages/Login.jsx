import { useState, useEffect } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import InputField from '../components/auth/InputField'
import PasswordInput from '../components/auth/PasswordInput'
import GoogleAuthButton from '../components/auth/GoogleAuthButton'
import { validateEmail } from '../utils/validation'

/**
 * Login Page
 * Production-level authentication with Google Sign-In
 */
const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  
  const { login, loginWithGoogle, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      const from = location.state?.from?.pathname || '/'
      navigate(from, { replace: true })
    }
  }, [user, navigate, location])

  // Check for success message from registration
  useEffect(() => {
    if (location.state?.registered) {
      setSuccessMessage('Account created successfully! Please log in.')
    }
  }, [location])

  // Validate email on blur
  const handleEmailBlur = () => {
    setTouched(prev => ({ ...prev, email: true }))
    const validation = validateEmail(email)
    if (!validation.isValid && email.length > 0) {
      setErrors(prev => ({ ...prev, email: validation.message }))
    } else {
      setErrors(prev => ({ ...prev, email: '' }))
    }
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setSuccessMessage('')
    setLoading(true)

    // Basic validation
    if (!email || !password) {
      setErrors({ general: 'Please fill in all fields' })
      setLoading(false)
      return
    }

    const result = await login(email, password)
    
    if (result.success) {
      const from = location.state?.from?.pathname || '/'
      navigate(from, { replace: true })
    } else {
      setErrors({ general: result.message })
    }
    
    setLoading(false)
  }

  // Handle Google Sign-In
  const handleGoogleSuccess = async (credential) => {
    setErrors({})
    setSuccessMessage('')
    
    const result = await loginWithGoogle(credential)
    
    if (result.success) {
      const from = location.state?.from?.pathname || '/'
      navigate(from, { replace: true })
    } else {
      setErrors({ general: result.message })
    }
    
    return result
  }

  const handleGoogleError = (error) => {
    console.error('Google sign-in error:', error)
    setErrors({ general: 'Google sign-in failed. Please try again.' })
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[var(--cv-accent)]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Card */}
        <div className="bg-[#12121a] rounded-2xl shadow-2xl border border-white/10 overflow-hidden">
          {/* Header */}
          <div className="p-8 pb-0 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--cv-accent)] to-[var(--cv-accent-2)] mb-4"
            >
              <span className="text-3xl">🏎️</span>
            </motion.div>
            <h1 className="text-2xl font-bold text-white mb-1">Welcome back</h1>
            <p className="text-gray-400 text-sm">Sign in to your CarVerse account</p>
          </div>

          {/* Form */}
          <div className="p-8">
            {/* Success Message */}
            <AnimatePresence>
              {successMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -10, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -10, height: 0 }}
                  className="mb-4 p-4 rounded-xl bg-green-500/10 border border-green-500/30"
                >
                  <p className="text-green-400 text-sm flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {successMessage}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* General Error */}
            <AnimatePresence>
              {errors.general && (
                <motion.div
                  initial={{ opacity: 0, y: -10, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -10, height: 0 }}
                  className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30"
                >
                  <p className="text-red-400 text-sm flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {errors.general}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Google Sign-In */}
            <GoogleAuthButton 
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              text="signin_with"
              disabled={loading}
            />

            {/* Divider */}
            <div className="flex items-center my-6">
              <div className="flex-1 h-px bg-white/10" />
              <span className="px-4 text-sm text-gray-500">or continue with email</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} noValidate>
              <InputField
                id="email"
                label="Email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (touched.email) {
                    const validation = validateEmail(e.target.value)
                    setErrors(prev => ({ ...prev, email: validation.isValid ? '' : validation.message }))
                  }
                }}
                onBlur={handleEmailBlur}
                placeholder="name@example.com"
                error={touched.email ? errors.email : ''}
                success={touched.email && email && !errors.email}
                required
                autoComplete="email"
                icon={
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                }
              />

              <PasswordInput
                id="password"
                label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                error={errors.password}
                required
                autoComplete="current-password"
              />

              {/* Forgot Password Link */}
              <div className="flex justify-end mb-6">
                <Link 
                  to="/forgot-password" 
                  className="text-sm text-gray-400 hover:text-[var(--cv-accent)] transition-colors"
                >
                  Forgot password?
                </Link>
              </div>

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className={`
                  w-full py-3.5 rounded-xl font-semibold text-white
                  transition-all duration-200
                  ${loading 
                    ? 'bg-gray-600 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-[var(--cv-accent)] to-[var(--cv-accent-2)] hover:shadow-lg hover:shadow-[var(--cv-accent)]/30'
                  }
                `}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                    />
                    Signing in...
                  </span>
                ) : (
                  'Sign in'
                )}
              </motion.button>
            </form>

            {/* Register Link */}
            <p className="mt-6 text-center text-gray-400 text-sm">
              Don't have an account?{' '}
              <Link 
                to="/register" 
                className="text-[var(--cv-accent)] hover:text-[var(--cv-accent-2)] font-medium transition-colors"
              >
                Create account
              </Link>
            </p>
          </div>
        </div>

        {/* Security note */}
        <p className="mt-6 text-center text-xs text-gray-600">
          🔒 Your data is encrypted and secure
        </p>
      </motion.div>
    </div>
  )
}

export default Login
