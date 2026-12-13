import type { FC, SubmitEvent } from 'react'
import { Button, Modal } from '../../design-system'
import { translate as t } from '../texts'
import { REJECTION_REASONS } from './consts'
import type { RejectionModalProps } from './types'
import styles from './styles.module.scss'
import { formText } from '../../browser'

export const RejectionModal: FC<RejectionModalProps> = ({ document, onSubmit, onClose }) => {
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault()
    onSubmit(formText(event.currentTarget, 'rejection_id'))
  }

  return (
    <Modal
      isOpen
      title={t('events.rejectionTitle', { number: document.number })}
      onClose={onClose}
      closeLabel={t('common.close')}
      footer={
        <>
          <Button type='submit' form='rejection-form'>
            {t('events.sendRejection')}
          </Button>
          <Button variant='secondary' onClick={onClose}>
            {t('common.close')}
          </Button>
        </>
      }
    >
      <form id='rejection-form' onSubmit={handleSubmit}>
        <p className={styles.description}>{t('events.rejectionDescription')}</p>
        <fieldset className={styles.reasons}>
          <legend>{t('events.rejectionReason')}</legend>
          {REJECTION_REASONS.map((reason, index) => (
            <label key={reason.id} className={styles.reason}>
              <input
                type='radio'
                name='rejection_id'
                value={reason.id}
                defaultChecked={index === 0}
              />{' '}
              {t(reason.label)}
            </label>
          ))}
        </fieldset>
      </form>
    </Modal>
  )
}
