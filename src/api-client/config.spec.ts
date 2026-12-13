import { apiBaseUrl } from './config'

describe('apiBaseUrl', () => {
  afterEach(() => {
    delete (globalThis as Record<string, unknown>).__API_BASE_URL__
  })

  it('targets the same origin when no base URL is configured', () => {
    expect(apiBaseUrl()).toBe('')
  })

  it('uses the configured base URL', () => {
    ;(globalThis as Record<string, unknown>).__API_BASE_URL__ = 'http://localhost:8080'

    expect(apiBaseUrl()).toBe('http://localhost:8080')
  })
})
