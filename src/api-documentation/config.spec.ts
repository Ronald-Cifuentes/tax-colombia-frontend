import { DEFAULT_DOCUMENTATION_URL, documentationUrl } from './config'

describe('documentationUrl', () => {
  afterEach(() => {
    delete (globalThis as Record<string, unknown>).__DOCUMENTATION_URL__
  })

  it('uses the Facturalatam manual unless configured', () => {
    expect(documentationUrl()).toBe(DEFAULT_DOCUMENTATION_URL)
  })

  it('uses the configured address, even an empty one', () => {
    ;(globalThis as Record<string, unknown>).__DOCUMENTATION_URL__ = ''

    expect(documentationUrl()).toBe('')
  })
})
