import type { FC } from 'react'
import { Alert, Button, Modal } from '../../design-system'
import { translate as t } from '../texts'
import { notify } from '../../notifications'
import { serverMessage } from '../../api-client'
import { confirmDocumentState } from '../adapters/documents-api'
import type { StateModalProps } from './types'

export const StateModal: FC<StateModalProps> = ({ documentId, onClose, onChanged }) => {
  const confirm = async (): Promise<void> => {
    try {
      await confirmDocumentState(documentId)
      onClose()
      onChanged()
    } catch (error) {
      notify('error', serverMessage(error, t('common.unexpectedError')))
    }
  }

  return (
    <Modal
      isOpen
      title={t('documents.stateTitle')}
      onClose={onClose}
      closeLabel={t('common.close')}
      size='lg'
      footer={
        <>
          <Button variant='secondary' onClick={onClose}>
            {t('common.close')}
          </Button>
          <Button variant='success' onClick={confirm}>
            {t('documents.confirm')}
          </Button>
        </>
      }
    >
      <Alert tone='danger'>
        {t('documents.stateWarningStart')} <strong>CUFE</strong> {t('documents.stateWarningEnd')}
      </Alert>
    </Modal>
  )
}
