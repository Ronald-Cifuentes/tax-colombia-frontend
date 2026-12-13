import type { FC } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaSave } from 'react-icons/fa'
import { Button, Modal, Spinner } from '../../design-system'
import { translate as t } from '../texts'
import { ResolutionForm } from '../ResolutionForm'
import type { ResolutionFormModalProps } from './types'

export const ResolutionFormModal: FC<ResolutionFormModalProps> = ({
  isOpen,
  title,
  onClose,
  ...form
}) => {
  useSignals()
  const busy = useSignal(false)
  const saveLabel = form.mode === 'edit' ? t('resolutions.update') : t('common.save')

  return (
    <Modal
      isOpen={isOpen}
      title={title}
      onClose={onClose}
      closeLabel={t('common.close')}
      size='lg'
      footer={
        <>
          <Button variant='secondary' onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type='submit' form='resolution-form' disabled={busy.value}>
            {busy.value ? <Spinner label={t('common.saving')} /> : <FaSave aria-hidden='true' />}
            {busy.value ? t('common.saving') : saveLabel}
          </Button>
        </>
      }
    >
      <ResolutionForm formId='resolution-form' busy={busy} {...form} />
    </Modal>
  )
}
