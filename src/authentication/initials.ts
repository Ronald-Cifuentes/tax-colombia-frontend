export function nameInitials(name: string): string {
  const parts = name.trim().split(' ')
  const initials =
    parts.length >= 2 ? parts[0].charAt(0) + parts[1].charAt(0) : parts[0].slice(0, 2)
  return initials.toUpperCase()
}
