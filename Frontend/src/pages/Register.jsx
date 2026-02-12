import { useState, useEffect, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import InputField from '../components/auth/InputField'
import PasswordInput from '../components/auth/PasswordInput'
import GoogleAuthButton from '../components/auth/GoogleAuthButton'
import { validateEmail, validateUsername, validatePassword } from '../utils/validation'

// Debounce helper
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value)
  
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  
  return debouncedValue
}

/**
 * Register Page
 * Production-level registration with real-time validation
 */
const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [loading, setLoading] = useState(false)
  const [checkingUsername, setCheckingUsername] = useState(false)
  const [checkingEmail, setCheckingEmail] = useState(false)
  const [validFields, setValidFields] = useState({})
  
  const { register, loginWithGoogle, checkEmailExists, checkUsernameExists, user } = useAuth()
  const navigate = useNavigate()

  // Debounced values for async validation
  const debouncedUsername = useDebounce(formData.username, 500)
  const debouncedEmail = useDebounce(formData.email, 500)

  // Password validation state
  const passwordValidation = validatePassword(formData.password)

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/', { replace: true })
    }
  }, [user, navigate])

  // Check username availability
  useEffect(() => {
    const checkUsername = async () => {
      if (!debouncedUsername || debouncedUsername.length < 3) return
      
      const usernameValidation = validateUsername(debouncedUsername)
      if (!usernameValidation.isValid) return
      
      setCheckingUsername(true)
      const exists = await checkUsernameExists(debouncedUsername)
      setCheckingUsername(false)
      
      if (exists) {
        setErrors(prev => ({ ...prev, username: 'Username already in use. Choose a different username.' }))
        setValidFields(prev => ({ ...prev, username: false }))
      } else {
        setErrors(prev => ({ ...prev, username: '' }))
        setValidFields(prev => ({ ...prev, username: true }))
      }
    }
    
    if (touched.username) {
      checkUsername()
    }
  }, [debouncedUsername, touched.username, checkUsernameExists])

  // Check email availability
  useEffect(() => {
    const checkEmail = async () => {
      if (!debouncedEmail) return
      
      const emailValidation = validateEmail(debouncedEmail)
      if (!emailValidation.isValid) return
      
      setCheckingEmail(true)
      const exists = await checkEmailExists(debouncedEmail)
      setCheckingEmail(false)
      
      if (exists) {
        setErrors(prev => ({ ...prev, email: 'Email already in use. Try another one.' }))
        setValidFields(prev => ({ ...prev, email: false }))
      } else {
        setErrors(prev => ({ ...prev, email: '' }))
        setValidFields(prev => ({ ...prev, email: true }))
      }
    }
    
    if (touched.email) {
      checkEmail()
    }
  }, [debouncedEmail, touched.email, checkEmailExists])

  // Handle input change
  const handleChange = (field) => (e) => {
    const value = e.target.value
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Real-time validation for touched fields
    if (touched[field]) {
      validateField(field, value)
    }
  }

  // Handle blur
  const handleBlur = (field) => () => {
    setTouched(prev => ({ ...prev, [field]: true }))
    validateField(field, formData[field])
  }

  // Validate individual field
  const validateField = (field, value) => {
    let error = ''
    
    switch (field) {
      case 'username':
        const usernameVal = validateUsername(value)
        error = usernameVal.message
        if (!error && validFields.username === false) {
          error = 'Username already in use. Choose a different username.'
        }
        break
        
      case 'email':
        const emailVal = validateEmail(value)
        error = emailVal.message
        if (!error && validFields.email === false) {
          error = 'Email already in use. Try another one.'
        }
        break
        
      case 'password':
        if (!passwordValidation.isValid && value.length > 0) {
          error = 'Password does not meet requirements'
        }
        // Also check confirm password match
        if (formData.confirmPassword && value !== formData.confirmPassword) {
          setErrors(prev => ({ ...prev, confirmPassword: 'Passwords do not match' }))
        } else if (formData.confirmPassword) {
          setErrors(prev => ({ ...prev, confirmPassword: '' }))
        }
        break
        
      case 'confirmPassword':
        if (value !== formData.password) {
          error = 'Passwords do not match'
        }
        break
    }
    
    setErrors(prev => ({ ...prev, [field]: error }))
  }

  // Check if form is valid
  const isFormValid = () => {
    return (
      formData.username.length >= 3 &&
      formData.email &&
      validateEmail(formData.email).isValid &&
      passwordValidation.isValid &&
      formData.password === formData.confirmPassword &&
      !errors.username &&
      !errors.email &&
      validFields.username !== false &&
      validFields.email !== false
    )
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate all fields
    Object.keys(formData).forEach(field => {
      setTouched(prev => ({ ...prev, [field]: true }))
      validateField(field, formData[field])
    })
    
    if (!isFormValid()) {
      return
    }
    
    setLoading(true)
    
    const result = await register(formData.username, formData.email, formData.password)
    
    if (result.success) {
      navigate('/', { replace: true })
    } else {
      // Handle specific field errors from backend
      if (result.field) {
        setErrors(prev => ({ ...prev, [result.field]: result.message }))
        if (result.status === 409) {
          setValidFields(prev => ({ ...prev, [result.field]: false }))
        }
      } else {
        setErrors(prev => ({ ...prev, general: result.message }))
      }
    }
    
    setLoading(false)
  }

  // Handle Google Sign-Up
  const handleGoogleSuccess = async (credential) => {
    setErrors({})
    
    const result = await loginWithGoogle(credential)
    
    if (result.success) {
      navigate('/', { replace: true })
    } else {
      setErrors({ general: result.message })
    }
    
    return result
  }

  const handleGoogleError = (error) => {
    console.error('Google sign-up error:', error)
    setErrors({ general: 'Google sign-up failed. Please try again.' })
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-[var(--cv-accent)]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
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
              <span className="text-3xl">🚀</span>
            </motion.div>
            <h1 className="text-2xl font-bold text-white mb-1">Create account</h1>
            <p className="text-gray-400 text-sm">Join CarVerse and explore amazing cars</p>
          </div>

          {/* Form */}
          <div className="p-8">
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

            {/* Google Sign-Up */}
            <GoogleAuthButton 
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              text="signup_with"
              disabled={loading}
            />

            {/* Divider */}
            <div className="flex items-center my-6">
              <div className="flex-1 h-px bg-white/10" />
              <span className="px-4 text-sm text-gray-500">or register with email</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* Registration Form */}
            <form onSubmit={handleSubmit} noValidate>
              {/* Username */}
              <div className="relative">
                <InputField
                  id="username"
                  label="Username"
                  type="text"
                  value={formData.username}
                  onChange={handleChange('username')}
                  onBlur={handleBlur('username')}
                  placeholder="Choose a username"
                  error={touched.username ? errors.username : ''}
                  success={touched.username && validFields.username && !errors.username}
                  required
                  autoComplete="username"
                  icon={
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  }
                />
                {checkingUsername && (
                  <div className="absolute right-3 top-9">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-gray-600 border-t-gray-300 rounded-full"
                    />
                  </div>
                )}
              </div>

              {/* Email */}
              <div className="relative">
                <InputField
                  id="email"
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange('email')}
                  onBlur={handleBlur('email')}
                  placeholder="name@example.com"
                  error={touched.email ? errors.email : ''}
                  success={touched.email && validFields.email && !errors.email}
                  required
                  autoComplete="email"
                  icon={
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  }
                />
                {checkingEmail && (
                  <div className="absolute right-3 top-9">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-gray-600 border-t-gray-300 rounded-full"
                    />
                  </div>
                )}
              </div>

              {/* Password */}
              <PasswordInput
                id="password"
                label="Password"
                value={formData.password}
                onChange={handleChange('password')}
                onBlur={handleBlur('password')}
                placeholder="Create a strong password"
                error={touched.password ? errors.password : ''}
                required
                autoComplete="new-password"
                showStrength={true}
                showRequirements={true}
              />

              {/* Confirm Password */}
              <PasswordInput
                id="confirmPassword"
                label="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange('confirmPassword')}
                onBlur={handleBlur('confirmPassword')}
                placeholder="Confirm your password"
                error={touched.confirmPassword ? errors.confirmPassword : ''}
                required
                autoComplete="new-password"
              />

              {/* Terms */}
              <p className="text-xs text-gray-500 mb-6">
                By creating an account, you agree to our{' '}
                <Link to="/terms" className="text-[var(--cv-accent)] hover:underline">Terms of Service</Link>
                {' '}and{' '}
                <Link to="/privacy" className="text-[var(--cv-accent)] hover:underline">Privacy Policy</Link>
              </p>

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={loading || !isFormValid()}
                whileHover={isFormValid() && !loading ? { scale: 1.01 } : {}}
                whileTap={isFormValid() && !loading ? { scale: 0.99 } : {}}
                className={`
                  w-full py-3.5 rounded-xl font-semibold text-white
                  transition-all duration-200
                  ${loading || !isFormValid()
                    ? 'bg-gray-700 cursor-not-allowed opacity-60' 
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
                    Creating account...
                  </span>
                ) : (
                  'Create account'
                )}
              </motion.button>
            </form>

            {/* Login Link */}
            <p className="mt-6 text-center text-gray-400 text-sm">
              Already have an account?{' '}
              <Link 
                to="/login" 
                className="text-[var(--cv-accent)] hover:text-[var(--cv-accent-2)] font-medium transition-colors"
              >
                Sign in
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

export default Register
