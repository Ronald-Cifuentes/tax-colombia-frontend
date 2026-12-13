const EXCEL_EPOCH_OFFSET_DAYS = 25569

const MILLISECONDS_PER_DAY = 86400 * 1000

const SECONDS_PER_DAY = 86400

export function cellText(value: unknown): string {
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return value.toString()
  if (value instanceof Date) return value.toString()
  return value === null || value === undefined ? '' : JSON.stringify(value)
}

export function toInteger(value: unknown): number | null {
  return value ? Number.parseInt(cellText(value), 10) : null
}

export function toNumberOrNull(value: unknown): number | null {
  return value ? Number(value) : null
}

export function isTrue(value: unknown): boolean {
  return cellText(value).toLowerCase() === 'true'
}

export function textOrNull(value: unknown): string | null {
  return value ? cellText(value) : null
}

export function tryParseJson(value: unknown): unknown {
  if (!value) return null
  if (typeof value === 'object') return value
  try {
    return JSON.parse(cellText(value))
  } catch {
    return null
  }
}

export function formatDecimal(value: unknown): string {
  return value ? Number(value).toFixed(2) : '0.00'
}

export function formatDate(value: unknown): unknown {
  if (!value) return null
  if (typeof value === 'string' && value.includes('/')) {
    const parts = value.split('/')
    if (parts.length === 3)
      return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`
  }
  if (typeof value === 'number') {
    return new Date((value - EXCEL_EPOCH_OFFSET_DAYS) * MILLISECONDS_PER_DAY)
      .toISOString()
      .split('T')[0]
  }
  if (value instanceof Date) return value.toISOString().split('T')[0]
  return value
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export function formatTime(value: unknown): string | null {
  if (!value) return null
  if (typeof value === 'number') {
    const seconds = Math.round((value % 1) * SECONDS_PER_DAY)
    return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`
  }
  if (value instanceof Date) return value.toTimeString().split(' ')[0]
  const text = cellText(value).trim()
  const last = text.split(' ').pop() as string
  if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(last)) return last.length === 5 ? `${last}:00` : last
  if (/^\d{2}:\d{2}:\d{2}\.\d+$/.test(text)) return text.split('.')[0]
  return text
}

export function normalizeRow(row: Readonly<Record<string, unknown>>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [key.trim().toLowerCase(), value])
  )
}
