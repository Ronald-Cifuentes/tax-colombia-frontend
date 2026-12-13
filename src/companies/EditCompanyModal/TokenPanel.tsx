import type { FC } from 'react'
import { FaRegCopy } from 'react-icons/fa'
import { copyText } from '../../browser'
import { Button, FieldFrame, controlClassName } from '../../design-system'
import { translate as t } from '../texts'
import { notify } from '../../notifications'
import { TOKEN_COPIED_MILLISECONDS, TOKEN_MISSING_MILLISECONDS } from './consts'
import type { TokenPanelProps } from './types'
import styles from './styles.module.scss'

export const TokenPanel: FC<TokenPanelProps> = ({ apiToken }) => {
  const copy = async (): Promise<void> => {
    if (!apiToken) {
      notify('error', t('companies.noTokenToCopy'), TOKEN_MISSING_MILLISECONDS)
      return
    }
    try {
      await copyText(apiToken)
      notify('success', t('companies.tokenCopied'), TOKEN_COPIED_MILLISECONDS)
    } catch {
      notify('error', t('common.copyFailed'))
    }
  }

  return (
    <FieldFrame
      id='company-token-input'
      label={t('companies.token')}
      help={t('companies.tokenHelp')}
    >
      <div className={styles.inputGroup}>
        <input
          id='company-token-input'
          className={controlClassName()}
          value={apiToken}
          placeholder={t('companies.noToken')}
          aria-describedby='company-token-input-help'
          readOnly
        />
        <Button
          variant='outline-secondary'
          title={t('companies.copyToken')}
          aria-label={t('companies.copyToken')}
          onClick={copy}
        >
          <FaRegCopy aria-hidden='true' />
        </Button>
      </div>
    </FieldFrame>
  )
}
