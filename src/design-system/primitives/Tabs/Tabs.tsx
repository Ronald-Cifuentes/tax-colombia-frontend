import type { FC, KeyboardEvent } from 'react'
import { nextEnabledTab, panelId, tabId } from './functions'
import type { TabsProps } from './types'
import styles from './styles.module.scss'

export const Tabs: FC<TabsProps> = ({
  items,
  activeId,
  onSelect,
  label,
  idPrefix,
  variant,
  className,
}) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    const next = nextEnabledTab(items, activeId, event.key)
    if (!next) return
    event.preventDefault()
    onSelect(next.id)
    document.getElementById(tabId(idPrefix, next.id))?.focus()
  }

  return (
    <div
      role='tablist'
      aria-label={label}
      className={[styles.tablist, styles[variant], className].filter(Boolean).join(' ')}
    >
      {items.map(item => {
        const isActive = item.id === activeId
        return (
          <button
            key={item.id}
            type='button'
            role='tab'
            id={tabId(idPrefix, item.id)}
            aria-controls={panelId(idPrefix, item.id)}
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            disabled={item.disabled}
            className={[styles.tab, isActive ? styles.active : ''].filter(Boolean).join(' ')}
            onClick={() => onSelect(item.id)}
            onKeyDown={handleKeyDown}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
