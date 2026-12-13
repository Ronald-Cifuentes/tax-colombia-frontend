import { readValidated, readFlag, write, setFlag, clearFlag, remove } from './local-storage'

const KEY = 'spec-key'

function isYesOrNo(value: string): value is 'yes' | 'no' {
  return value === 'yes' || value === 'no'
}

function breakStorage(): void {
  jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('storage unavailable')
  })
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('storage unavailable')
  })
  jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
    throw new Error('storage unavailable')
  })
}

describe('local storage persistence', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  describe('readValidated', () => {
    it('returns the stored value when it passes validation', () => {
      localStorage.setItem(KEY, 'yes')

      expect(readValidated(KEY, isYesOrNo)).toBe('yes')
    })

    it('returns null when nothing is stored', () => {
      expect(readValidated(KEY, isYesOrNo)).toBeNull()
    })

    it('rejects a stored value that fails validation', () => {
      localStorage.setItem(KEY, 'maybe')

      expect(readValidated(KEY, isYesOrNo)).toBeNull()
    })

    it('returns null when storage is unavailable', () => {
      breakStorage()

      expect(readValidated(KEY, isYesOrNo)).toBeNull()
    })
  })

  describe('write', () => {
    it('stores the value', () => {
      write(KEY, 'yes')

      expect(localStorage.getItem(KEY)).toBe('yes')
    })

    it('stays silent when storage is unavailable', () => {
      breakStorage()

      expect(() => write(KEY, 'yes')).not.toThrow()
    })
  })

  describe('remove', () => {
    it('deletes the key', () => {
      localStorage.setItem(KEY, 'yes')

      remove(KEY)

      expect(localStorage.getItem(KEY)).toBeNull()
    })

    it('stays silent when storage is unavailable', () => {
      breakStorage()

      expect(() => remove(KEY)).not.toThrow()
    })
  })

  describe('flags', () => {
    it('reads a stored true flag', () => {
      localStorage.setItem(KEY, 'true')

      expect(readFlag(KEY)).toBe(true)
    })

    it('treats any other stored text as false', () => {
      localStorage.setItem(KEY, 'TRUE')

      expect(readFlag(KEY)).toBe(false)
    })

    it('treats a missing key as false', () => {
      expect(readFlag(KEY)).toBe(false)
    })

    it('returns false when storage is unavailable', () => {
      breakStorage()

      expect(readFlag(KEY)).toBe(false)
    })

    it('sets a flag by storing true', () => {
      setFlag(KEY)

      expect(localStorage.getItem(KEY)).toBe('true')
    })

    it('clears a flag by removing the key', () => {
      localStorage.setItem(KEY, 'true')

      clearFlag(KEY)

      expect(localStorage.getItem(KEY)).toBeNull()
    })
  })
})
