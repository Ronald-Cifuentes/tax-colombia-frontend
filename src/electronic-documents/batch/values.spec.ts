import {
  cellText,
  formatDate,
  formatDecimal,
  formatTime,
  isTrue,
  normalizeRow,
  textOrNull,
  toInteger,
  toNumberOrNull,
  tryParseJson,
} from './values'

describe('spreadsheet value conversions', () => {
  it('writes every kind of cell as text', () => {
    const issued = new Date(2026, 11, 11)

    expect(cellText('FE-1')).toBe('FE-1')
    expect(cellText(19)).toBe('19')
    expect(cellText(true)).toBe('true')
    expect(cellText(issued)).toBe(issued.toString())
    expect(cellText(null)).toBe('')
    expect(cellText(undefined)).toBe('')
    expect(cellText({ number: ['Repetido'] })).toBe('{"number":["Repetido"]}')
  })

  it('converts optional numbers', () => {
    expect(toInteger('7')).toBe(7)
    expect(toInteger('')).toBeNull()
    expect(toNumberOrNull('1.5')).toBe(1.5)
    expect(toNumberOrNull(undefined)).toBeNull()
    expect(textOrNull(3001234567)).toBe('3001234567')
    expect(textOrNull(null)).toBeNull()
  })

  it('reads booleans written as text', () => {
    expect(isTrue('TRUE')).toBe(true)
    expect(isTrue(undefined)).toBe(false)
  })

  it('parses embedded JSON', () => {
    expect(tryParseJson('{"a":1}')).toEqual({ a: 1 })
    expect(tryParseJson({ a: 2 })).toEqual({ a: 2 })
    expect(tryParseJson('no json')).toBeNull()
    expect(tryParseJson('')).toBeNull()
  })

  it('formats decimals with two places', () => {
    expect(formatDecimal('105000')).toBe('105000.00')
    expect(formatDecimal(0)).toBe('0.00')
  })

  it('normalizes dates from the formats Excel produces', () => {
    expect(formatDate('9/3/2026')).toBe('2026-03-09')
    expect(formatDate('1/2')).toBe('1/2')
    expect(formatDate(46000)).toBe('2025-12-09')
    expect(formatDate(new Date('2026-12-11T10:00:00Z'))).toBe('2026-12-11')
    expect(formatDate('2026-12-11')).toBe('2026-12-11')
    expect(formatDate(null)).toBeNull()
  })

  it('normalizes times from the formats Excel produces', () => {
    expect(formatTime('12:32')).toBe('12:32:00')
    expect(formatTime('2026-12-11 12:32:21')).toBe('12:32:21')
    expect(formatTime('12:32:21.500')).toBe('12:32:21')
    expect(formatTime('mañana')).toBe('mañana')
    expect(formatTime(0.5)).toBe('12:00:00')
    expect(formatTime(new Date(2026, 11, 11, 8, 5, 9))).toBe('08:05:09')
    expect(formatTime('')).toBeNull()
  })

  it('normalizes header names', () => {
    expect(normalizeRow({ ' Number ': 1 })).toEqual({ number: 1 })
  })
})
