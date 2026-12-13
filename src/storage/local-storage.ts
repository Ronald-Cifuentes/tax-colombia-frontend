export function readValidated<T extends string>(
  key: string,
  isValid: (value: string) => value is T
): T | null {
  try {
    const stored = localStorage.getItem(key)
    return stored !== null && isValid(stored) ? stored : null
  } catch {
    return null
  }
}

export function readFlag(key: string): boolean {
  try {
    return localStorage.getItem(key) === 'true'
  } catch {
    return false
  }
}

export function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {}
}

export function remove(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {}
}

export function setFlag(key: string): void {
  write(key, 'true')
}

export function clearFlag(key: string): void {
  remove(key)
}
