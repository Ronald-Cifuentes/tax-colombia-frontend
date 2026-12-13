import type { ChangeEvent, FC } from 'react'
import { TextField } from '../../design-system'
import { translate as t } from '../texts'
import type { CreditNoteDraft } from '../types'
import type { CreditNoteFieldsProps } from './types'
import styles from './styles.module.scss'

export const CreditNoteFields: FC<CreditNoteFieldsProps> = ({ draft, onChange }) => {
  const update =
    (field: keyof CreditNoteDraft) =>
    (event: ChangeEvent<HTMLInputElement>): void =>
      onChange({ ...draft, [field]: event.target.value })

  return (
    <fieldset className={styles.box}>
      <legend className={styles.legend}>{t('registration.creditNote')}</legend>
      <TextField
        id='credit-prefix'
        label={t('registration.creditNotePrefix')}
        value={draft.prefix}
        onChange={update('prefix')}
      />
      <TextField
        id='credit-resolution'
        label={t('registration.resolutionNumber')}
        value={draft.resolution}
        onChange={update('resolution')}
      />
      <TextField
        id='credit-from'
        type='number'
        label={t('registration.rangeFrom')}
        value={draft.from}
        onChange={update('from')}
      />
      <TextField
        id='credit-to'
        type='number'
        label={t('registration.rangeTo')}
        value={draft.to}
        onChange={update('to')}
      />
      <TextField
        id='credit-date-from'
        type='date'
        label={t('registration.validFrom')}
        value={draft.date_from}
        onChange={update('date_from')}
        className={styles.half}
      />
      <TextField
        id='credit-date-to'
        type='date'
        label={t('registration.validTo')}
        value={draft.date_to}
        onChange={update('date_to')}
        className={styles.half}
      />
    </fieldset>
  )
}
