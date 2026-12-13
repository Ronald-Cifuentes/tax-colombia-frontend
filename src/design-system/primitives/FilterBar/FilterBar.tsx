import type { FC, SubmitEvent, ReactElement } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaFilter, FaSearch, FaTimes } from 'react-icons/fa'
import { Card } from '../Card'
import { controlClassName } from '../Field'
import { Panel } from '../Panel'
import { activeField, hasSearch, searchDisplay } from './functions'
import type { FilterBarProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../../local-state'
import { formText } from '../../../browser'

export const FilterBar: FC<FilterBarProps> = ({
  fields,
  value,
  total,
  labels,
  onSearch,
  onClear,
}) => {
  useSignals()
  const fieldKey = useSignal(value.field)
  const current = activeField(fields, value.field)
  const editing = activeField(fields, fieldKey.value)
  const searching = hasSearch(current, value)

  if (total === 0 && !searching) return null

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault()
    onSearch({
      field: editing.key,
      term: formText(event.currentTarget, 'term'),
      to: formText(event.currentTarget, 'to'),
    })
  }

  const valueControl = (): ReactElement => (
    <>
      {editing.control === 'text' && (
        <input
          key={editing.key}
          name='term'
          type='text'
          autoComplete='off'
          aria-label={labels.value}
          placeholder={labels.valuePlaceholder}
          className={[controlClassName(), styles.value].join(' ')}
          defaultValue={editing.key === current.key ? value.term : ''}
        />
      )}
      {editing.control === 'date' && (
        <>
          <input
            name='term'
            type='date'
            aria-label={labels.from}
            className={[controlClassName(), styles.date].join(' ')}
            defaultValue={editing.key === current.key ? value.term : ''}
          />
          <span className={styles.separator}>–</span>
          <input
            name='to'
            type='date'
            aria-label={labels.to}
            className={[controlClassName(), styles.date].join(' ')}
            defaultValue={editing.key === current.key ? value.to : ''}
          />
        </>
      )}
      {editing.control === 'select' && (
        <select
          key={editing.key}
          name='term'
          aria-label={editing.label}
          className={[controlClassName(), styles.value].join(' ')}
          defaultValue={editing.key === current.key ? value.term : undefined}
        >
          {editing.options?.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </>
  )

  return (
    <Card className={styles.card}>
      <Panel className={styles.panel}>
        <form role='search' className={styles.bar} onSubmit={handleSubmit}>
          <span className={styles.icon} aria-hidden='true'>
            <FaFilter />
          </span>
          <select
            aria-label={labels.field}
            className={[controlClassName(), styles.field].join(' ')}
            value={fieldKey.value}
            onChange={event => setSignal(fieldKey, event.target.value)}
          >
            {fields.map(field => (
              <option key={field.key} value={field.key}>
                {field.label}
              </option>
            ))}
          </select>
          {valueControl()}
          <button type='submit' className={styles.submit}>
            <FaSearch aria-hidden='true' /> {labels.search}
          </button>
          {searching && (
            <button
              type='button'
              className={styles.clear}
              title={labels.clearTitle}
              onClick={onClear}
            >
              <FaTimes aria-hidden='true' /> {labels.clear}
            </button>
          )}
        </form>
        {searching && (
          <small className={styles.results}>
            {labels.results(total, current.label, searchDisplay(current, value))}
          </small>
        )}
      </Panel>
    </Card>
  )
}
