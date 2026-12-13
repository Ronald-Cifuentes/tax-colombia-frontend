const PRIME_WEIGHTS = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71]

const MODULUS = 11

export function verificationDigit(nit: string): string {
  if (nit.length === 0) return ''
  const digits = [...nit].reverse()
  const sum = digits
    .slice(0, PRIME_WEIGHTS.length)
    .reduce((total, digit, index) => total + Number(digit) * PRIME_WEIGHTS[index], 0)
  const remainder = sum % MODULUS
  return String(remainder > 1 ? MODULUS - remainder : remainder)
}
