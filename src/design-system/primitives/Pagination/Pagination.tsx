import type { FC } from 'react'
import { FaAngleLeft, FaAngleRight } from 'react-icons/fa'
import { pageSlots } from './functions'
import type { PaginationProps } from './types'
import styles from './styles.module.scss'

export const Pagination: FC<PaginationProps> = ({
  currentPage,
  lastPage,
  onSelect,
  label,
  previousLabel,
  nextLabel,
}) => {
  if (lastPage <= 1) return null

  return (
    <nav aria-label={label}>
      <ul className={styles.pagination}>
        <li className={styles.item}>
          <button
            type='button'
            className={styles.link}
            aria-label={previousLabel}
            disabled={currentPage <= 1}
            onClick={() => onSelect(currentPage - 1)}
          >
            <FaAngleLeft aria-hidden='true' />
          </button>
        </li>
        {pageSlots(currentPage, lastPage).map(slot =>
          typeof slot === 'number' ? (
            <li key={slot} className={styles.item}>
              <button
                type='button'
                className={[styles.link, slot === currentPage ? styles.active : ''].join(' ')}
                aria-current={slot === currentPage ? 'page' : undefined}
                onClick={() => onSelect(slot)}
              >
                {slot}
              </button>
            </li>
          ) : (
            <li key={slot} className={styles.item}>
              <span className={[styles.link, styles.gap].join(' ')}>...</span>
            </li>
          )
        )}
        <li className={styles.item}>
          <button
            type='button'
            className={styles.link}
            aria-label={nextLabel}
            disabled={currentPage >= lastPage}
            onClick={() => onSelect(currentPage + 1)}
          >
            <FaAngleRight aria-hidden='true' />
          </button>
        </li>
      </ul>
    </nav>
  )
}
