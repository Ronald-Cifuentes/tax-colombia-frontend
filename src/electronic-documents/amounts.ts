const CENTS = 100

export function roundAmount(value: number): string {
  return String((Math.sign(value) * Math.round(Math.abs(value) * CENTS)) / CENTS)
}

export function formatThousands(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
