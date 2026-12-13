import '@testing-library/jest-dom'
import '@testing-library/jest-dom/jest-globals'

Element.prototype.scrollIntoView = jest.fn()

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
})

let rafId = 0
window.requestAnimationFrame = (callback: FrameRequestCallback): number => {
  rafId += 1
  callback(rafId)
  return rafId
}

window.cancelAnimationFrame = (): void => {}

class MockResizeObserver {
  callback: ResizeObserverCallback
  constructor(callback: ResizeObserverCallback) {
    this.callback = callback
  }
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
window.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver

const ACT_WARNING_PATTERN = /not wrapped in act/i

let actViolationDetected = false
let actViolationMessage = ''

const originalConsoleError = console.error

let passthroughSink: (...args: unknown[]) => void = originalConsoleError

console.error = function (...args: unknown[]): void {
  const message = args.map(String).join(' ')

  if (ACT_WARNING_PATTERN.test(message)) {
    actViolationDetected = true
    actViolationMessage = message.slice(0, 500)
  }

  passthroughSink.apply(console, args)
}

beforeEach(() => {
  actViolationDetected = false
  actViolationMessage = ''
})

afterEach(() => {
  if (actViolationDetected) {
    const error = new Error(
      `act(...) violation detected — wrap state updates in act(); wait for the update with findBy* or waitFor\n\n` +
        `Violation message: ${actViolationMessage}`
    )
    actViolationDetected = false
    actViolationMessage = ''
    throw error
  }
})

export const __actGuardTestHelpers = {
  simulateActWarning: (): void => {
    console.error('Warning: An update to Component inside a test was not wrapped in act(...)')
  },
  isViolationDetected: (): boolean => actViolationDetected,
  resetViolationState: (): void => {
    actViolationDetected = false
    actViolationMessage = ''
  },
  setPassthroughSinkForTesting: (sink: (...args: unknown[]) => void): (() => void) => {
    const previous = passthroughSink
    passthroughSink = sink
    return (): void => {
      passthroughSink = previous
    }
  },
}
