import { dismiss, notices } from '../../notifications'
import { handleUnhandledRejection, registerUnhandledRejectionHandler } from './unhandled-rejection'

describe('Unhandled rejection handler (HIGH-001)', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    notices.value.forEach(notice => dismiss(notice.id))
    jest.useRealTimers()
  })

  it('reports the failure through the notification stack', () => {
    handleUnhandledRejection()

    expect(notices.value).toEqual([
      expect.objectContaining({ tone: 'error', text: 'Error interno del servidor' }),
    ])
  })

  it('reports rejections dispatched on the global object once registered', () => {
    registerUnhandledRejectionHandler()

    globalThis.dispatchEvent(new Event('unhandledrejection'))

    expect(notices.value.map(notice => notice.text)).toEqual(['Error interno del servidor'])
  })
})
