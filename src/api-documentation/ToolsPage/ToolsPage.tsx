import type { FC } from 'react'
import { TbExternalLink } from 'react-icons/tb'
import { Alert, Panel } from '../../design-system'
import { translate as t } from '../texts'
import { PageHeader } from '../../layouts'
import { documentationUrl } from '../config'
import styles from './styles.module.scss'

export const ToolsPage: FC = () => {
  const url = documentationUrl()

  return (
    <>
      <PageHeader
        title={
          <span className={styles.title}>
            {t('apiDocumentation.title')}
            <a
              href={url || 'about:blank'}
              target='_blank'
              rel='noopener noreferrer'
              className={styles.external}
              title={t('apiDocumentation.openInNewTab')}
              aria-label={t('apiDocumentation.openInNewTab')}
            >
              <TbExternalLink aria-hidden='true' />
            </a>
          </span>
        }
      />
      <Panel className={styles.panel}>
        {!url && <Alert tone='warning'>{t('apiDocumentation.missingUrl')}</Alert>}
        <iframe
          src={url || 'about:blank'}
          title={t('apiDocumentation.title')}
          className={styles.frame}
          allow='clipboard-write; clipboard-read'
          loading='lazy'
          referrerPolicy='no-referrer'
        />
      </Panel>
    </>
  )
}
