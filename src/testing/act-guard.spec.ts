import { __actGuardTestHelpers } from '../../jest-setup'

const {
  simulateActWarning,
  isViolationDetected,
  resetViolationState,
  setPassthroughSinkForTesting,
} = __actGuardTestHelpers

describe('act() violation guard', () => {
  let sink: jest.Mock
  let restoreSink: () => void

  beforeEach(() => {
    sink = jest.fn()
    restoreSink = setPassthroughSinkForTesting(sink)
  })

  afterEach(() => {
    restoreSink()
    resetViolationState()
  })

  it('passes fixtures through to the sink (pass-through behavior verified)', () => {
    console.error('Some pass-through fixture')
    expect(sink).toHaveBeenCalledWith('Some pass-through fixture')
  })

  describe('detection mechanism', () => {
    it('detects act() warning pattern in console.error', () => {
      simulateActWarning()

      expect(isViolationDetected()).toBe(true)
    })

    it('does NOT trigger on unrelated console.error messages', () => {
      resetViolationState()

      console.error('Some other error')
      console.error('Warning: Something else happened')
      console.error('Error: Failed to load resource')

      expect(isViolationDetected()).toBe(false)
    })

    it('resets violation state correctly', () => {
      simulateActWarning()
      expect(isViolationDetected()).toBe(true)

      resetViolationState()
      expect(isViolationDetected()).toBe(false)
    })

    it('detects variation of act warning message', () => {
      resetViolationState()

      console.error(
        'Warning: An update to TestComponent inside a test was not wrapped in act(...).'
      )
      expect(isViolationDetected()).toBe(true)

      resetViolationState()
      console.error('not wrapped in act')
      expect(isViolationDetected()).toBe(true)

      resetViolationState()
      console.error('NOT WRAPPED IN ACT')
      expect(isViolationDetected()).toBe(true)
    })
  })

  describe('non-interference', () => {
    it('allows ErrorBoundary console.error output', () => {
      resetViolationState()

      console.error('Error: Uncaught [Error: Test error]')
      console.error('The above error occurred in the <ThrowingChild> component')

      expect(isViolationDetected()).toBe(false)
    })

    it('allows React prop type warnings', () => {
      resetViolationState()

      console.error('Warning: Failed prop type: Invalid prop')

      expect(isViolationDetected()).toBe(false)
    })
  })
})
