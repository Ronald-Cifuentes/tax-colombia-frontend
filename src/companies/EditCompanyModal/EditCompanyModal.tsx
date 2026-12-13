import type { FC } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { Button, Modal, Spinner, TabPanel, Tabs } from '../../design-system'
import { translate as t } from '../texts'
import { CertificateForm } from './CertificateForm'
import { CompanyInfoForm } from './CompanyInfoForm'
import {
  CERTIFICATE_FORM_ID,
  EDIT_TABS,
  INFO_FORM_ID,
  LOGO_FORM_ID,
  SUBMIT_ACTIONS,
} from './consts'
import { LogoForm } from './LogoForm'
import { TokenPanel } from './TokenPanel'
import type { EditCompanyModalProps, EditTab } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const EditCompanyModal: FC<EditCompanyModalProps> = ({
  company,
  catalogs,
  onClose,
  onUpdated,
}) => {
  useSignals()
  const tab = useSignal<EditTab>('info')
  const busy = useSignal(false)

  const close = (): void => {
    setSignal(tab, 'info')
    onClose()
  }
  const saved = (): void => {
    close()
    onUpdated()
  }

  const action = SUBMIT_ACTIONS[tab.value]
  const footer = (
    <>
      <Button variant='secondary' onClick={close}>
        {t('common.close')}
      </Button>
      {action && (
        <Button type='submit' variant={action.variant} form={action.form} disabled={busy.value}>
          {busy.value ? (
            <Spinner label={t(action.busyLabel)} />
          ) : (
            <action.icon aria-hidden='true' />
          )}
          {t(busy.value ? action.busyLabel : action.label)}
        </Button>
      )}
    </>
  )

  return (
    <Modal
      isOpen={company !== null}
      title={t('companies.edit')}
      onClose={close}
      closeLabel={t('common.close')}
      size='lg'
      footer={footer}
    >
      {company && (
        <>
          <Tabs
            items={EDIT_TABS}
            activeId={tab.value}
            onSelect={id => setSignal(tab, id as EditTab)}
            label={t('companies.tabsLabel')}
            idPrefix='company'
            variant='pills'
          />
          <TabPanel idPrefix='company' tabId={tab.value} className={styles.tabContent}>
            {tab.value === 'info' && (
              <CompanyInfoForm
                key={company.id}
                company={company}
                catalogs={catalogs}
                formId={INFO_FORM_ID}
                busy={busy}
                onSaved={saved}
              />
            )}
            {tab.value === 'logo' && (
              <LogoForm company={company} formId={LOGO_FORM_ID} busy={busy} />
            )}
            {tab.value === 'token' && <TokenPanel apiToken={company.apiToken} />}
            {tab.value === 'certificate' && (
              <CertificateForm
                company={company}
                formId={CERTIFICATE_FORM_ID}
                busy={busy}
                onSaved={saved}
              />
            )}
          </TabPanel>
        </>
      )}
    </Modal>
  )
}
