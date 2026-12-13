import type { FC } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaCopy } from 'react-icons/fa'
import { copyText } from '../../browser'
import { notify } from '../../notifications'
import { Button, Modal, controlClassName } from '../../design-system'
import { translate as t } from '../texts'
import type { CufeModalProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const CufeModal: FC<CufeModalProps> = ({ cufe, onClose }) => {
  useSignals()
  const copied = useSignal(false)

  const copy = async (): Promise<void> => {
    try {
      await copyText(cufe)
      setSignal(copied, true)
    } catch {
      notify('error', t('common.copyFailed'))
    }
  }

  return (
    <Modal
      isOpen
      title={t('documents.cufeTitle')}
      onClose={onClose}
      closeLabel={t('common.close')}
      footer={
        <Button variant='secondary' onClick={onClose}>
          {t('common.close')}
        </Button>
      }
    >
      <label htmlFor='cufeValue' className={styles.muted}>
        {t('documents.cufeLabel')}
      </label>
      <div className={styles.inputGroup}>
        <input id='cufeValue' className={controlClassName()} value={cufe} readOnly />
        <Button variant='outline-secondary' size='sm' onClick={copy}>
          <FaCopy aria-hidden='true' /> {t('documents.copy')}
        </Button>
      </div>
      {copied.value && <small className={styles.copied}>{t('documents.copiedCufe')}</small>}
    </Modal>
  )
}
