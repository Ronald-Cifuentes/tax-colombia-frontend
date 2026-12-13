import { verificationDigit } from './verification-digit'

describe('verificationDigit', () => {
  it.each([
    ['900123456', '8'],
    ['800197268', '4'],
    ['860002964', '4'],
    ['1', '8'],
    ['22', '2'],
  ])('computes the DIAN check digit of %s', (nit, digit) => {
    expect(verificationDigit(nit)).toBe(digit)
  })

  it('keeps a remainder of zero or one as the digit', () => {
    expect(verificationDigit('0')).toBe('0')
    expect(verificationDigit('4')).toBe('1')
  })

  it('returns nothing for an empty number', () => {
    expect(verificationDigit('')).toBe('')
  })

  it('weighs at most fifteen digits', () => {
    expect(verificationDigit('1111111111111111')).toBe(verificationDigit('111111111111111'))
  })
})
