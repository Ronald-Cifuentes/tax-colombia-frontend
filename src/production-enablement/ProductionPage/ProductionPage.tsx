import { useEffect, type FC, type ReactElement } from 'react'
import { Link, useParams } from 'wouter'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaArrowLeft, FaFileInvoice } from 'react-icons/fa'
import { TbList, TbSettingsCog } from 'react-icons/tb'
import { errorMessage, useRemoteData } from '../../api-client'
import { EnvironmentBadge, fetchCompanyProfile } from '../../companies'
import { Alert, Badge, Spinner, TabPanel, Tabs, buttonClassName } from '../../design-system'
import { DocumentsList } from '../../electronic-documents'
import { translate as t } from '../texts'
import { PageHeader } from '../../layouts'
import { CompanyEventsPanel } from '../../radian-events'
import { ResolutionsTab } from '../../resolutions'
import { write } from '../../storage'
import { EnablementWizard } from '../EnablementWizard'
import { EventEnablement } from '../EventEnablement'
import {
  FAMILY_LABEL,
  MAIN_TABS,
  PRODUCTION_TAB_STORAGE_KEY,
  TAB_SWITCH_LOADER_MILLISECONDS,
} from './consts'
import type { MainTab, ProductionPageProps, SubTab } from './types'
import { initialFamily } from './functions'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const ProductionPage: FC<ProductionPageProps> = ({ family }) => {
  useSignals()
  const { nit = '' } = useParams<{ nit: string }>()
  const profile = useRemoteData(`profile-${nit}`, () => fetchCompanyProfile(nit))
  const main = useSignal<MainTab>(initialFamily(family))
  const sub = useSignal<SubTab>('list')
  const switching = useSignal(false)

  useEffect(() => {
    if (!switching.value) return undefined
    const timer = setTimeout(() => setSignal(switching, false), TAB_SWITCH_LOADER_MILLISECONDS)
    return (): void => clearTimeout(timer)
  }, [switching, switching.value])

  const state = profile.state.value
  if (state.status === 'failed') {
    return (
      <Alert tone='danger'>{t('common.loadFailed', { reason: errorMessage(state.error) })}</Alert>
    )
  }
  const loader = (
    <div className={styles.loader}>
      <Spinner label={t('enablement.loading')} size='lg' />
      <div className={styles.loaderText}>{t('enablement.loading')}</div>
    </div>
  )
  if (state.status === 'loading') return loader
  const company = state.data

  const subContent = (): ReactElement => {
    const scope = main.value
    if (scope === 'event') {
      return sub.value === 'list' ? (
        <CompanyEventsPanel company={company} />
      ) : (
        <EventEnablement company={company} onCompanyChanged={profile.reload} />
      )
    }
    if (sub.value === 'list') return <DocumentsList company={company} scope={scope} />
    if (sub.value === 'production') {
      return <EnablementWizard company={company} scope={scope} onCompanyChanged={profile.reload} />
    }
    return <ResolutionsTab company={company} scope={scope} />
  }

  const selectMain = (id: string): void => {
    setSignal(main, id as MainTab)
    setSignal(sub, 'list')
    setSignal(switching, true)
    write(PRODUCTION_TAB_STORAGE_KEY, id)
  }

  const subTabs = [
    {
      id: 'list',
      label: (
        <>
          <TbList size={16} aria-hidden='true' /> {t('enablement.subList')}
        </>
      ),
    },
    {
      id: 'production',
      label: (
        <>
          <TbSettingsCog size={16} aria-hidden='true' /> {t('enablement.subProduction')}
        </>
      ),
    },
    ...(main.value === 'event'
      ? []
      : [
          {
            id: 'resolutions',
            label: (
              <>
                <FaFileInvoice aria-hidden='true' /> {t('enablement.subResolutions')}
              </>
            ),
          },
        ]),
  ]

  return (
    <div className={styles.page}>
      {switching.value && loader}
      {!family && (
        <Tabs
          items={MAIN_TABS.map(tab => ({
            id: tab.id,
            disabled: tab.enterprise,
            label: (
              <>
                <img src={tab.icon} alt='' className={styles.tabIcon} />
                {t(tab.label)}
                {tab.enterprise && (
                  <Badge tone='enterprise' className={styles.enterprise}>
                    {t('common.enterprise')}
                  </Badge>
                )}
              </>
            ),
          }))}
          activeId={main.value}
          onSelect={selectMain}
          label={t('enablement.documentTypes')}
          idPrefix='documents'
          variant='document'
        />
      )}
      <TabPanel idPrefix='documents' tabId={main.value} className={styles.pane}>
        <PageHeader
          title={`${company.name} - ${company.identificationNumber}`}
          subtitle={
            <>
              <span className={styles.muted}>{t(FAMILY_LABEL[main.value])}</span>
              <EnvironmentBadge status={company.environments[main.value]} />
            </>
          }
          actions={
            <Link href='/home' className={buttonClassName('secondary', 'sm')}>
              <FaArrowLeft aria-hidden='true' /> {t('common.back')}
            </Link>
          }
        />
        <Tabs
          items={subTabs}
          activeId={sub.value}
          onSelect={id => setSignal(sub, id as SubTab)}
          label={t(FAMILY_LABEL[main.value])}
          idPrefix={main.value}
          variant='sub'
        />
        <TabPanel idPrefix={main.value} tabId={sub.value} className={styles.content}>
          {subContent()}
        </TabPanel>
      </TabPanel>
    </div>
  )
}
