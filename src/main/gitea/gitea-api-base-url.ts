export { normalizeGiteaApiBaseUrl } from './auth-config'

/** Returns the instance web base URL (no trailing slash, no /api/v1), or null when not http(s). */
export function normalizeGiteaWebBaseUrl(value: string): string | null {
  const trimmed = value
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/api\/v1$/i, '')
  try {
    const url = new URL(trimmed)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return null
    }
    return `${url.protocol}//${url.host.toLowerCase()}${url.pathname.replace(/\/+$/, '')}`
  } catch {
    return null
  }
}
