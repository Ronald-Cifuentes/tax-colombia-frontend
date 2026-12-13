import styles from './styles.module.scss'

export function describedBy(id: string, error?: string, help?: unknown): string | undefined {
  const ids = [error ? `${id}-error` : '', help ? `${id}-help` : ''].filter(Boolean)
  return ids.length > 0 ? ids.join(' ') : undefined
}

export function controlClassName(error?: string): string {
  return [styles.control, error ? styles.invalid : ''].filter(Boolean).join(' ')
}
