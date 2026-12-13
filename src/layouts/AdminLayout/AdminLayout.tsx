import type { FC } from 'react'
import { Link } from 'wouter'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { TbLetterASmall, TbMenu2 } from 'react-icons/tb'
import { useEscapeKey } from '../../browser'
import type { AdminLayoutProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const AdminLayout: FC<AdminLayoutProps> = ({
  brand,
  menu,
  navigationLabel,
  menuToggleLabel,
  account,
  identity,
  children,
}) => {
  useSignals()
  const isMenuOpen = useSignal(false)
  const closeMenu = (): void => {
    setSignal(isMenuOpen, false)
  }
  useEscapeKey(isMenuOpen.value, closeMenu)

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <button
          type='button'
          className={styles.menuToggle}
          aria-label={menuToggleLabel}
          aria-expanded={isMenuOpen.value}
          aria-controls='sidebar-left'
          onClick={() => setSignal(isMenuOpen, !isMenuOpen.value)}
        >
          <TbMenu2 aria-hidden='true' />
        </button>
        <div className={styles.headerRow}>
          {identity}
          <div className={styles.headerRight}>{account}</div>
        </div>
      </header>
      <aside
        id='sidebar-left'
        className={[styles.sidebar, isMenuOpen.value ? styles.open : ''].filter(Boolean).join(' ')}
      >
        <div className={styles.sidebarHeader}>
          <Link href={brand.href} className={styles.brand} onClick={closeMenu}>
            <span className={styles.brandIcon}>
              <TbLetterASmall aria-hidden='true' />
            </span>
            <span className={styles.brandText}>
              <span className={styles.brandTitle}>{brand.title}</span>
              <br />
              <span className={styles.brandSubtitle}>{brand.subtitle}</span>
            </span>
          </Link>
        </div>
        <nav aria-label={navigationLabel}>
          <ul className={styles.menu}>
            {menu.map(entry => (
              <li key={entry.id}>
                {entry.opensInNewTab ? (
                  <a
                    href={entry.href}
                    target='_blank'
                    rel='noopener noreferrer'
                    className={styles.link}
                  >
                    <entry.icon aria-hidden='true' />
                    <span>{entry.label}</span>
                  </a>
                ) : (
                  <Link
                    href={entry.href}
                    className={[styles.link, entry.isActive ? styles.active : '']
                      .filter(Boolean)
                      .join(' ')}
                    aria-current={entry.isActive ? 'page' : undefined}
                    onClick={closeMenu}
                  >
                    <entry.icon aria-hidden='true' />
                    <span>{entry.label}</span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <main className={styles.content} id='main-wrapper'>
        {children}
      </main>
    </div>
  )
}
