import type { FC } from 'react'
import { Link } from 'wouter'
import { resolveUrl } from '../../api-client'
import { translate as t } from '../texts'
import { POSTMAN_COLLECTION_URL, SWAGGER_UI_PATH } from '../config'
import styles from './styles.module.scss'

export const SwaggerPage: FC = () => (
  <div className={styles.page}>
    <iframe
      src={resolveUrl(SWAGGER_UI_PATH)}
      title={t('apiDocumentation.swaggerTitle')}
      className={styles.frame}
    />
    <footer className={styles.footer}>
      <p>
        {t('apiDocumentation.postmanPrefix')}{' '}
        <a href={POSTMAN_COLLECTION_URL} target='_blank' rel='noopener noreferrer'>
          {t('apiDocumentation.postmanLink')}
        </a>
      </p>
      <br />
      <Link href='/'>{t('apiDocumentation.backToApp')}</Link>
    </footer>
  </div>
)
