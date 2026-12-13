import type { FC } from 'react'
import { Link } from 'wouter'
import { FaArrowLeft, FaUpload } from 'react-icons/fa'
import { EnvironmentBadge } from '../../companies'
import { Button, buttonClassName } from '../../design-system'
import { translate as t } from '../texts'
import { PageHeader } from '../../layouts'
import { ALL_SCOPE_BADGES } from '../DocumentsList/consts'
import type { DocumentsHeaderProps } from './types'
import styles from './styles.module.scss'

export const DocumentsHeader: FC<DocumentsHeaderProps> = ({ company, scope, onBulkUpload }) => (
  <PageHeader
    title={`${company.name} - ${company.identificationNumber}`}
    subtitle={
      <>
        <span className={styles.muted}>{t('documents.chooseType')}</span>
        {scope === 'all' ? (
          ALL_SCOPE_BADGES.map(badge => (
            <EnvironmentBadge
              key={badge.scope}
              status={company.environments[badge.scope]}
              label={badge.label}
            />
          ))
        ) : (
          <EnvironmentBadge status={company.environments[scope]} />
        )}
      </>
    }
    actions={
      <>
        <Link href='/home' className={buttonClassName('secondary', 'sm')}>
          <FaArrowLeft aria-hidden='true' /> {t('common.back')}
        </Link>
        {scope === 'invoice' && (
          <Button size='sm' className={styles.bulk} onClick={onBulkUpload}>
            <FaUpload aria-hidden='true' /> {t('documents.bulkUpload')}
          </Button>
        )}
      </>
    }
  />
)
