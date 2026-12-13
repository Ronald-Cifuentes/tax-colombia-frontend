const SHORT_SECRET_LENGTH = 8

export function shortSecret(): string {
  return crypto.randomUUID().slice(0, SHORT_SECRET_LENGTH)
}
