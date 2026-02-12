import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/**
 * Reusable Input Field Component
 * Features: validation states, error/success UI, accessibility
 */
const InputField = ({
  id,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  success,
  hint,
  required = false,
  disabled = false,
  autoComplete,
  icon,
  className = ''
}) => {
  const [isFocused, setIsFocused] = useState(false)

  // Determine border color based on state
  const getBorderClass = () => {
    if (error) return 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
    if (success) return 'border-green-500 focus:border-green-500 focus:ring-green-500/20'
    if (isFocused) return 'border-[var(--cv-accent)] focus:border-[var(--cv-accent)] focus:ring-[var(--cv-accent)]/20'
    return 'border-gray-600 focus:border-[var(--cv-accent)] focus:ring-[var(--cv-accent)]/20'
  }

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
        {/* Icon */}
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            {icon}
          </div>
        )}

        {/* Input */}
        <input
          id={id}
          name={id}
          type={type}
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
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={`
            w-full px-4 py-3 rounded-xl
            bg-[#1a1a24] text-white placeholder-gray-500
            border-2 transition-all duration-200
            focus:outline-none focus:ring-4
            disabled:opacity-50 disabled:cursor-not-allowed
            ${icon ? 'pl-10' : ''}
            ${getBorderClass()}
          `}
        />

        {/* Success checkmark */}
        <AnimatePresence>
          {success && !error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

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

      {/* Hint Text */}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-gray-500">
          {hint}
        </p>
      )}
    </div>
  )
}

export default InputField


