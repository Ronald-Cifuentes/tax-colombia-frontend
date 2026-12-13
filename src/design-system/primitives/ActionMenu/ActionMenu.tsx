import { useEffect, useId, useRef, type FC, type KeyboardEvent } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { useEscapeKey } from '../../../browser'
import { focusSibling } from './functions'
import type { ActionMenuItem, ActionMenuProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../../local-state'

export const ActionMenu: FC<ActionMenuProps> = ({
  label,
  trigger,
  items,
  heading,
  className,
  triggerClassName,
}) => {
  useSignals()
  const isOpen = useSignal(false)
  const menuId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const close = (): void => {
    setSignal(isOpen, false)
    triggerRef.current?.focus()
  }

  useEscapeKey(isOpen.value, close)

  useEffect(() => {
    if (!isOpen.value) return undefined
    rootRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
    const handlePointerDown = (event: PointerEvent): void => {
      if (!rootRef.current?.contains(event.target as Node)) setSignal(isOpen, false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return (): void => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isOpen, isOpen.value])

  const select = (item: ActionMenuItem): void => {
    close()
    item.onSelect?.()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    focusSibling(document.activeElement, event.key === 'ArrowDown' ? 1 : -1)
  }

  return (
    <div ref={rootRef} className={[styles.root, className].filter(Boolean).join(' ')}>
      <button
        ref={triggerRef}
        type='button'
        className={[styles.trigger, triggerClassName].filter(Boolean).join(' ')}
        aria-label={label}
        aria-haspopup='menu'
        aria-expanded={isOpen.value}
        aria-controls={menuId}
        onClick={() => setSignal(isOpen, !isOpen.value)}
      >
        {trigger}
      </button>
      {isOpen.value && (
        <div className={styles.menu}>
          {heading && <div className={styles.heading}>{heading}</div>}
          <div id={menuId} role='menu' aria-label={label}>
            {items.map(item => (
              <div
                key={item.id}
                role='none'
                className={item.dividerBefore ? styles.divided : undefined}
              >
                <button
                  type='button'
                  role='menuitem'
                  tabIndex={-1}
                  className={styles.item}
                  onClick={() => select(item)}
                  onKeyDown={handleKeyDown}
                >
                  {item.icon && <span className={styles.icon}>{item.icon}</span>}
                  <span className={styles.label}>{item.label}</span>
                  {item.badge}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
