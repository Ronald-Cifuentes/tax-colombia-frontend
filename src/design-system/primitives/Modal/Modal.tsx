import { useId, useRef, type FC } from 'react'
import { createPortal } from 'react-dom'
import { useFocusTrap } from '../../../accessibility'
import { useBodyScrollLock, useEscapeKey } from '../../../browser'
import type { ModalProps } from './types'
import styles from './styles.module.scss'

export const Modal: FC<ModalProps> = ({
  isOpen,
  title,
  onClose,
  closeLabel,
  children,
  footer,
  headerExtra,
  size = 'md',
}) => {
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  useFocusTrap(dialogRef, isOpen)
  useEscapeKey(isOpen, onClose)
  useBodyScrollLock(isOpen)

  if (!isOpen) return null

  return createPortal(
    <div className={styles.overlay}>
      <div className={styles.backdrop} aria-hidden='true' onClick={onClose} />
      <dialog
        ref={dialogRef}
        open
        aria-modal='true'
        aria-labelledby={titleId}
        tabIndex={-1}
        className={[styles.dialog, styles[size]].join(' ')}
      >
        <div className={styles.content}>
          <div className={styles.header}>
            <h5 id={titleId} className={styles.title}>
              {title}
            </h5>
            {headerExtra}
            <button
              type='button'
              className={styles.close}
              aria-label={closeLabel}
              onClick={onClose}
            >
              <span aria-hidden='true'>&times;</span>
            </button>
          </div>
          <div className={styles.body}>{children}</div>
          {footer && <div className={styles.footer}>{footer}</div>}
        </div>
      </dialog>
    </div>,
    document.body
  )
}
