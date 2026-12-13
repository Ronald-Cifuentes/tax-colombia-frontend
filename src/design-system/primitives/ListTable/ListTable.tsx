import type { ReactElement } from 'react'
import { pinnedOffsets } from './functions'
import type { ListTableProps } from './types'
import styles from './styles.module.scss'

export function ListTable<Row>({
  columns,
  rows,
  rowKey,
  emptyText,
  striped = false,
  label,
}: Readonly<ListTableProps<Row>>): ReactElement {
  const width = columns.reduce((total, column) => total + column.width, 0)
  const offsets = pinnedOffsets(columns)

  return (
    <div className={styles.frame}>
      <table className={styles.table} style={{ width }} aria-label={label}>
        <colgroup>
          {columns.map(column => (
            <col key={column.key} style={{ width: column.width }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {columns.map(column => (
              <th
                key={column.key}
                className={offsets.has(column.key) ? styles.pinned : undefined}
                style={offsets.has(column.key) ? { right: offsets.get(column.key) } : undefined}
              >
                <div className={styles.cell}>{column.label}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr
              key={rowKey(row)}
              className={striped && index % 2 === 1 ? styles.striped : undefined}
            >
              {columns.map(column => (
                <td
                  key={column.key}
                  className={offsets.has(column.key) ? styles.pinned : undefined}
                  style={offsets.has(column.key) ? { right: offsets.get(column.key) } : undefined}
                >
                  <div className={styles.cell}>{column.render(row)}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <div className={styles.empty}>{emptyText}</div>}
    </div>
  )
}
