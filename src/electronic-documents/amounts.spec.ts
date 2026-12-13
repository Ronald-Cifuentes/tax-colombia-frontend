import { formatThousands, roundAmount } from './amounts'

describe('roundAmount', () => {
  it('prints amounts the way PHP echoes round($value, 2)', () => {
    expect(roundAmount(19950)).toBe('19950')
    expect(roundAmount(119950.5)).toBe('119950.5')
    expect(roundAmount(10.005)).toBe('10.01')
    expect(roundAmount(-2.345)).toBe('-2.35')
  })
})

describe('formatThousands', () => {
  it('prints amounts the way PHP number_format($value, 2) does', () => {
    expect(formatThousands(119000)).toBe('119,000.00')
    expect(formatThousands(0.5)).toBe('0.50')
  })
})
