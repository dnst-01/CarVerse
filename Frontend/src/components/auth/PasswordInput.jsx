import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { validatePassword, getStrengthColor, PASSWORD_REQUIREMENTS } from '../../utils/validation'

/**
 * Password Input Component
 * Features: show/hide toggle, strength indicator, real-time validation
 */
const PasswordInput = ({
  id,
  label = 'Password',
  value,
  onChange,
  onBlur,
  placeholder = 'Enter your password',
  error,
  required = false,
  disabled = false,
  showStrength = false,
  showRequirements = false,
  autoComplete = 'current-password',
  className = ''
}) => {
  const [showPassword, setShowPassword] = useState(false)
  const [isFocused, setIsFocused] = useState(false)

  // Get password validation
  const validation = validatePassword(value)

  // Determine border color
  const getBorderClass = () => {
    if (error) return 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
    if (showStrength && validation.isValid) return 'border-green-500 focus:border-green-500 focus:ring-green-500/20'
    if (isFocused) return 'border-[var(--cv-accent)] focus:border-[var(--cv-accent)] focus:ring-[var(--cv-accent)]/20'
    return 'border-gray-600 focus:border-[var(--cv-accent)] focus:ring-[var(--cv-accent)]/20'
  }

  // Eye icon component
  const EyeIcon = ({ visible }) => (
    <svg 
      className="w-5 h-5" 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
    >
      {visible ? (
        <>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </>
      ) : (
        <>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
        </>
      )}
    </svg>
  )

  return (
    <div className={`mb-4 ${className}`}>
      {/* Label */}
      <label 
        htmlFor={id} 
        className="block text-sm font-medium text-gray-200 mb-1.5"
      >
        {label}
        {required && <span className="text-red-400 ml-1">*</span>}
      </label>

      {/* Input Container */}
      <div className="relative">
        {/* Lock Icon */}
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>

        {/* Input */}
        <input
          id={id}
          name={id}
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          onFocus={() => setIsFocused(true)}
          onBlur={(e) => {
            setIsFocused(false)
            onBlur?.(e)
          }}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`
            w-full pl-10 pr-12 py-3 rounded-xl
            bg-[#1a1a24] text-white placeholder-gray-500
            border-2 transition-all duration-200
            focus:outline-none focus:ring-4
            disabled:opacity-50 disabled:cursor-not-allowed
            ${getBorderClass()}
          `}
        />

        {/* Show/Hide Toggle Button */}
        <motion.button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors p-1"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          <EyeIcon visible={showPassword} />
        </motion.button>
      </div>

      {/* Password Strength Meter */}
      {showStrength && value.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-2"
        >
          {/* Strength Bar */}
          <div className="flex gap-1 mb-1.5">
            {[1, 2, 3, 4, 5].map((level) => (
              <motion.div
                key={level}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: level * 0.05 }}
                className={`h-1.5 flex-1 rounded-full ${
                  level <= validation.strength 
                    ? getStrengthColor(validation.strength)
                    : 'bg-gray-700'
                }`}
              />
            ))}
          </div>
          
          {/* Strength Label */}
          <p className={`text-xs font-medium ${
            validation.strength <= 2 ? 'text-red-400' :
            validation.strength === 3 ? 'text-yellow-400' :
            'text-green-400'
          }`}>
            Password strength: {validation.strengthLabel}
          </p>
        </motion.div>
      )}

      {/* Password Requirements */}
      {showRequirements && value.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-3 space-y-1.5"
        >
          {PASSWORD_REQUIREMENTS.map(({ key, label, icon }) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex items-center gap-2 text-xs transition-colors ${
                validation.checks[key] ? 'text-green-400' : 'text-gray-500'
              }`}
            >
              <motion.span
                initial={{ scale: 0.5 }}
                animate={{ scale: validation.checks[key] ? 1.2 : 1 }}
                transition={{ type: 'spring', stiffness: 500 }}
              >
                {validation.checks[key] ? '✓' : '○'}
              </motion.span>
              <span>{label}</span>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Error Message */}
      <AnimatePresence mode="wait">
        {error && (
          <motion.p
            key="error"
            initial={{ opacity: 0, y: -5, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -5, height: 0 }}
            id={`${id}-error`}
            role="alert"
            aria-live="polite"
            className="mt-1.5 text-sm text-red-400 flex items-center gap-1"
          >
            <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

export default PasswordInput


