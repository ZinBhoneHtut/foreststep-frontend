import { ApiError } from '../api/axios.js'

/**
 * Extract a user-friendly message from any error.
 */
export function getErrorMessage(err) {
  if (err instanceof ApiError) {
    return err.message
  }
  if (err?.message) {
    return err.message
  }
  return 'An unexpected error occurred'
}

/**
 * Extract field-level validation errors as a flat Record<field, message>.
 */
export function getFieldErrors(err) {
  if (err instanceof ApiError) {
    return err.getFieldErrors()
  }
  return {}
}

/**
 * Map a single field error from the backend to a Vuetify-compatible string.
 */
export function getFieldError(err, fieldName) {
  const errors = getFieldErrors(err)
  return errors[fieldName] || ''
}

/**
 * Build Vuetify rule-compatible error states from backend validation details.
 */
export function buildServerErrors(err) {
  const errors = getFieldErrors(err)
  return Object.fromEntries(
    Object.entries(errors).map(([field, message]) => [field, [message]])
  )
}
