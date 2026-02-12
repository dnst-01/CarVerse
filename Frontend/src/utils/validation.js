/**
 * Password validation rules and utilities
 * Production-level validation for secure authentication
 */

// Password requirements
export const PASSWORD_RULES = {
  minLength: 8,
  hasUppercase: /[A-Z]/,
  hasLowercase: /[a-z]/,
  hasNumber: /[0-9]/,
  hasSpecial: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/
}

/**
 * Validate password strength
 * @param {string} password 
 * @returns {Object} Validation result with individual checks
 */
export const validatePassword = (password) => {
  const checks = {
    minLength: password.length >= PASSWORD_RULES.minLength,
    hasUppercase: PASSWORD_RULES.hasUppercase.test(password),
    hasLowercase: PASSWORD_RULES.hasLowercase.test(password),
    hasNumber: PASSWORD_RULES.hasNumber.test(password),
    hasSpecial: PASSWORD_RULES.hasSpecial.test(password)
  }

  const isValid = Object.values(checks).every(Boolean)
  const strength = Object.values(checks).filter(Boolean).length

  return {
    isValid,
    checks,
    strength, // 0-5 score
    strengthLabel: getStrengthLabel(strength)
  }
}

/**
 * Get human-readable strength label
 */
const getStrengthLabel = (strength) => {
  if (strength <= 1) return 'Very Weak'
  if (strength === 2) return 'Weak'
  if (strength === 3) return 'Fair'
  if (strength === 4) return 'Strong'
  return 'Very Strong'
}

/**
 * Get strength color for UI
 */
export const getStrengthColor = (strength) => {
  if (strength <= 1) return 'bg-red-500'
  if (strength === 2) return 'bg-orange-500'
  if (strength === 3) return 'bg-yellow-500'
  if (strength === 4) return 'bg-lime-500'
  return 'bg-green-500'
}

/**
 * Validate email format
 */
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return {
    isValid: emailRegex.test(email),
    message: emailRegex.test(email) ? '' : 'Please enter a valid email address'
  }
}

/**
 * Validate username
 */
export const validateUsername = (username) => {
  const trimmed = username.trim()
  
  if (trimmed.length < 3) {
    return { isValid: false, message: 'Username must be at least 3 characters' }
  }
  
  if (trimmed.length > 30) {
    return { isValid: false, message: 'Username must be less than 30 characters' }
  }
  
  if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) {
    return { isValid: false, message: 'Username can only contain letters, numbers, and underscores' }
  }
  
  return { isValid: true, message: '' }
}

/**
 * Password requirement messages for UI display
 */
export const PASSWORD_REQUIREMENTS = [
  { key: 'minLength', label: 'At least 8 characters', icon: '📏' },
  { key: 'hasUppercase', label: 'One uppercase letter (A-Z)', icon: '🔠' },
  { key: 'hasLowercase', label: 'One lowercase letter (a-z)', icon: '🔡' },
  { key: 'hasNumber', label: 'One number (0-9)', icon: '🔢' },
  { key: 'hasSpecial', label: 'One special character (!@#$...)', icon: '✨' }
]


