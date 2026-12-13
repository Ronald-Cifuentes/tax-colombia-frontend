import type { FC, ReactElement } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaExclamationTriangle, FaInfoCircle, FaSearch } from 'react-icons/fa'
import { translate as t } from '../texts'
import { readValidated, write } from '../../storage'
import { ALERT_LEVEL_CLASSES, TABLE_STATE_STORAGE_KEY } from '../consts'
import { SORT_INDICATORS } from './consts'
import { filterEntries, pageItems, PAGE_LENGTHS, parseTableState, sortEntries } from '../table'
import type { LogColumn, TableState } from '../types'
import type { LogTableProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const LogTable: FC<LogTableProps> = ({ entries }) => {
  useSignals()
  const state = useSignal<TableState>(
    parseTableState(
      readValidated(TABLE_STATE_STORAGE_KEY, (value): value is string => value.length > 0)
    )
  )
  const page = useSignal(1)
  const expanded = useSignal<ReadonlySet<number>>(new Set())

  const change = (next: Partial<TableState>): void => {
    setSignal(state, { ...state.value, ...next })
    setSignal(page, 1)
    write(TABLE_STATE_STORAGE_KEY, JSON.stringify(state.value))
  }

  const toggle = (index: number): void => {
    const next = new Set(expanded.value)
    if (next.has(index)) next.delete(index)
    else next.add(index)
    setSignal(expanded, next)
  }

  const { length, column, direction, search } = state.value
  const visible = sortEntries(filterEntries(entries, search), column, direction)
  const pages = Math.max(1, Math.ceil(visible.length / length))
  const start = (page.value - 1) * length
  const rows = visible.slice(start, start + length)

  const header = (name: LogColumn, label: string): ReactElement => {
    const sorted = column === name
    const { Icon, ariaSort } = SORT_INDICATORS[sorted ? direction : 'none']
    return (
      <th aria-sort={ariaSort}>
        <button
          type='button'
          className={styles.sort}
          onClick={() =>
            change({ column: name, direction: sorted && direction === 'asc' ? 'desc' : 'asc' })
          }
        >
          {label}
          <Icon className={sorted ? styles.sortActive : styles.sortIdle} aria-hidden='true' />
        </button>
      </th>
    )
  }

  return (
    <div>
      <div className={styles.controls}>
        <label className={styles.length}>
          {t('logs.show')}
          <select value={length} onChange={event => change({ length: Number(event.target.value) })}>
            {PAGE_LENGTHS.map(option => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {t('logs.entries')}
        </label>
        <label className={styles.search}>
          {t('logs.search')}
          <input
            type='search'
            value={search}
            onChange={event => change({ search: event.target.value })}
          />
        </label>
      </div>
      <table className={styles.table}>
        <thead>
          <tr>
            {header('level', t('logs.level'))}
            {header('context', t('logs.context'))}
            {header('date', t('logs.date'))}
            {header('text', t('logs.content'))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={4} className={styles.empty}>
                {t('logs.noMatches')}
              </td>
            </tr>
          )}
          {rows.map((entry, position) => {
            const index = start + position
            const alert = ALERT_LEVEL_CLASSES.includes(entry.levelClass)
            const LevelIcon = alert ? FaExclamationTriangle : FaInfoCircle
            return (
              <tr key={`${entry.date}-${index}`}>
                <td className={[styles.level, styles[entry.levelClass]].join(' ')}>
                  <LevelIcon aria-hidden='true' />
                  &nbsp;&nbsp;{entry.level}
                </td>
                <td className={styles.text}>{entry.context}</td>
                <td className={styles.date}>{entry.date}</td>
                <td className={styles.text}>
                  {entry.stack && (
                    <button
                      type='button'
                      className={styles.expand}
                      aria-expanded={expanded.value.has(index)}
                      aria-label={t('logs.stack')}
                      onClick={() => toggle(index)}
                    >
                      <FaSearch aria-hidden='true' />
                    </button>
                  )}
                  {entry.text}
                  {expanded.value.has(index) && <div className={styles.stack}>{entry.stack}</div>}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className={styles.footer}>
        <output>
          {visible.length === 0
            ? t('logs.showingNone')
            : t('logs.showing', {
                from: start + 1,
                to: Math.min(start + length, visible.length),
                total: visible.length,
              })}
        </output>
        <nav aria-label={t('common.pagination')}>
          <ul className={styles.pagination}>
            <li>
              <button
                type='button'
                disabled={page.value === 1}
                onClick={() => setSignal(page, page.value - 1)}
              >
                {t('logs.previous')}
              </button>
            </li>
            {pageItems(page.value, pages).map(item =>
              typeof item === 'number' ? (
                <li key={item}>
                  <button
                    type='button'
                    className={item === page.value ? styles.current : undefined}
                    aria-current={item === page.value ? 'page' : undefined}
                    onClick={() => setSignal(page, item)}
                  >
                    {item}
                  </button>
                </li>
              ) : (
                <li key={item} className={styles.gap}>
                  …
                </li>
              )
            )}
            <li>
              <button
                type='button'
                disabled={page.value === pages}
                onClick={() => setSignal(page, page.value + 1)}
              >
                {t('logs.next')}
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  )
}
