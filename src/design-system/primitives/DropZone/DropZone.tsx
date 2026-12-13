import type { DragEvent, FC } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaCloudUploadAlt } from 'react-icons/fa'
import type { DropZoneProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../../local-state'

export const DropZone: FC<DropZoneProps> = ({ id, accept, label, tip, children, onFile }) => {
  useSignals()
  const dragging = useSignal(false)

  const drop = (event: DragEvent<HTMLLabelElement>): void => {
    event.preventDefault()
    setSignal(dragging, false)
    const file = event.dataTransfer.files[0]
    if (file) onFile(file)
  }

  return (
    <div>
      <label
        htmlFor={id}
        className={[styles.zone, dragging.value ? styles.dragging : ''].join(' ')}
        onDragOver={event => {
          event.preventDefault()
          setSignal(dragging, true)
        }}
        onDragLeave={() => setSignal(dragging, false)}
        onDrop={drop}
      >
        <input
          id={id}
          type='file'
          accept={accept}
          aria-label={label}
          className={styles.input}
          onChange={event => {
            const file = event.target.files?.[0]
            if (file) onFile(file)
            event.target.value = ''
          }}
        />
        <FaCloudUploadAlt className={styles.icon} aria-hidden='true' />
        <span className={styles.text}>{children}</span>
      </label>
      <div className={styles.tip}>{tip}</div>
    </div>
  )
}
