/**
 * Resolve an image URL from the backend.
 * If the URL is already absolute (http:// or https://), returns it as-is.
 * Otherwise, prepends the configured image base URL.
 */
const IMAGE_BASE = import.meta.env.VITE_IMAGE_BASE_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

export function resolveImageUrl(url) {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  return IMAGE_BASE + url
}