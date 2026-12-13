import type { FC } from 'react'
import { TbFileText } from 'react-icons/tb'
import { DropZone } from '../../design-system'
import { translate as t } from '../texts'
import type { RutUploadProps } from './types'
import styles from './styles.module.scss'

export const RutUpload: FC<RutUploadProps> = ({ fileName, progress, onSelect, onReset }) => (
  <div className={styles.box}>
    <h5 className={styles.title}>{t('registration.rutTitle')}</h5>
    <DropZone
      id='rut-file'
      accept='application/pdf'
      label={t('registration.rutTitle')}
      tip={t('registration.rutTip')}
      onFile={onSelect}
    >
      {t('registration.dropHere')}
      <br />
      <em>{t('registration.orClick')}</em>
    </DropZone>
    {fileName && (
      <div className={styles.uploaded}>
        <div className={styles.header}>
          <span className={styles.name}>
            <TbFileText size={20} aria-hidden='true' /> {fileName}
          </span>
          <button
            type='button'
            className={styles.close}
            aria-label={t('registration.removeRut')}
            onClick={onReset}
          >
            <span aria-hidden='true'>&times;</span>
          </button>
        </div>
        <progress className={styles.progress} max={100} value={progress} aria-label={fileName} />
      </div>
    )}
  </div>
)
