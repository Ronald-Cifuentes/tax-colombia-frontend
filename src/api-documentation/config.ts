export const DEFAULT_DOCUMENTATION_URL = 'https://manual.facturalatam.com/apidian/instalacion'

export const POSTMAN_COLLECTION_URL =
  'https://documenter.getpostman.com/view/1431398/2sAY4uCido#intro'

export const SWAGGER_UI_PATH = '/api/documentation'

export function documentationUrl(): string {
  const configured = (globalThis as Record<string, unknown>).__DOCUMENTATION_URL__
  return typeof configured === 'string' ? configured : DEFAULT_DOCUMENTATION_URL
}
