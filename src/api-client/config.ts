export function apiBaseUrl(): string {
  const configured = (globalThis as Record<string, unknown>).__API_BASE_URL__
  return typeof configured === 'string' ? configured : ''
}
