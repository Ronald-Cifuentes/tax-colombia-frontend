import type { FC } from 'react'
import { Button, Modal } from '../../design-system'
import { translate as t } from '../texts'
import type { JsonModalProps } from './types'
import styles from './styles.module.scss'

export const JsonModal: FC<JsonModalProps> = ({ title, content, onClose }) => (
  <Modal
    isOpen
    title={title}
    onClose={onClose}
    closeLabel={t('common.close')}
    size='lg'
    footer={
      <Button variant='secondary' onClick={onClose}>
        {t('common.close')}
      </Button>
    }
  >
    <pre className={styles.json}>{content}</pre>
  </Modal>
)
