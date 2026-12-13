import type { FC, SubmitEvent } from 'react'
import { Button, controlClassName } from '../../design-system'
import { translate as t } from '../texts'
import type { PortalSearchProps } from './types'
import styles from './styles.module.scss'
import { formText } from '../../browser'

export const PortalSearch: FC<PortalSearchProps> = ({ fields, field, value, onSearch }) => {
  const submit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault()
    onSearch(
      formText(event.currentTarget, 'searchfield'),
      formText(event.currentTarget, 'searchvalue')
    )
  }

  return (
    <form className={styles.search} role='search' onSubmit={submit}>
      <select
        name='searchfield'
        aria-label={t('portals.searchField')}
        className={[controlClassName(), styles.field].join(' ')}
        defaultValue={field}
      >
        <option value=''>{t('portals.searchPlaceholder')}</option>
        {fields.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <input
        name='searchvalue'
        aria-label={t('portals.searchValue')}
        className={[controlClassName(), styles.value].join(' ')}
        defaultValue={value}
      />
      <Button type='submit'>{t('common.search')}</Button>
    </form>
  )
}
