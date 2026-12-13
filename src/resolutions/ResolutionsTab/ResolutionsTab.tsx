import type { FC } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaEdit, FaFlask, FaInfoCircle, FaPlus, FaRocket } from 'react-icons/fa'
import { useRemoteData } from '../../api-client'
import { fetchCatalogs } from '../../catalogs'
import { isProduction } from '../../companies'
import { Button, DataTable, TabPanel, Tabs } from '../../design-system'
import { translate as t } from '../texts'
import { fetchResolutions } from '../adapters/resolutions-api'
import { ResolutionFormModal } from '../ResolutionFormModal'
import type { Resolution } from '../types'
import { ENVIRONMENT_IDS, TYPE_DOCUMENT_IDS } from './consts'
import type { EnvironmentKey, ResolutionsTabProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const ResolutionsTab: FC<ResolutionsTabProps> = ({ company, scope }) => {
  useSignals()
  const nit = company.identificationNumber
  const ids = TYPE_DOCUMENT_IDS[scope]
  const environment = useSignal<EnvironmentKey>('hab')
  const creating = useSignal(false)
  const editing = useSignal<Resolution | null>(null)
  const listing = useRemoteData(`tab-resolutions-${nit}-${scope}`, () => fetchResolutions(nit, ids))
  const catalogs = useRemoteData('type-documents', () => fetchCatalogs(['type_documents']))
  const companyEnvironment: EnvironmentKey = isProduction(company.environments.invoice)
    ? 'prod'
    : 'hab'
  const companyLabel = t(
    companyEnvironment === 'prod' ? 'common.production' : 'common.habilitation'
  )
  const typeDocuments =
    catalogs.state.value.status === 'ready'
      ? catalogs.state.value.data.type_documents.filter(entry =>
          (ids as readonly number[]).includes(entry.id)
        )
      : []
  const label = t(environment.value === 'prod' ? 'common.production' : 'common.habilitation')
  const rows =
    listing.state.value.status === 'ready'
      ? listing.state.value.data.resolutions.filter(
          resolution => resolution.environmentId === ENVIRONMENT_IDS[environment.value]
        )
      : []

  const saved = (): void => {
    setSignal(creating, false)
    setSignal(editing, null)
    listing.reload()
  }

  return (
    <div className={styles.tab}>
      <Tabs
        items={[
          {
            id: 'hab',
            label: (
              <>
                <FaFlask aria-hidden='true' /> {t('common.habilitation')}
              </>
            ),
          },
          {
            id: 'prod',
            label: (
              <>
                <FaRocket aria-hidden='true' /> {t('common.production')}
              </>
            ),
          },
        ]}
        activeId={environment.value}
        onSelect={id => setSignal(environment, id as EnvironmentKey)}
        label={t('resolutions.environmentsLabel')}
        idPrefix={`resolutions-${scope}`}
        variant='env'
      />
      <TabPanel idPrefix={`resolutions-${scope}`} tabId={environment.value}>
        <div className={styles.heading}>
          <h5>{t('resolutions.inEnvironment', { environment: label })}</h5>
          {environment.value === companyEnvironment ? (
            <Button size='sm' onClick={() => setSignal(creating, true)}>
              <FaPlus aria-hidden='true' /> {t('resolutions.create')}
            </Button>
          ) : (
            <small className={styles.note}>
              <FaInfoCircle aria-hidden='true' />{' '}
              {t('resolutions.onlyCurrent', { environment: companyLabel })}
            </small>
          )}
        </div>
        <DataTable label={t('resolutions.inEnvironment', { environment: label })}>
          <thead>
            <tr>
              <th>{t('resolutions.prefix')}</th>
              <th>{t('resolutions.numberColumn')}</th>
              <th>{t('resolutions.typeDocument')}</th>
              <th>{t('resolutions.dateColumn')}</th>
              <th>{t('resolutions.range')}</th>
              <th>{t('resolutions.validity')}</th>
              <th>{t('resolutions.technicalKey')}</th>
              <th className={styles.actions}>{t('common.actionsColumn')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className={styles.empty}>
                  {t('resolutions.none', { environment: label })}
                </td>
              </tr>
            )}
            {rows.map(resolution => (
              <tr key={resolution.id}>
                <td>{resolution.prefix}</td>
                <td>{resolution.resolution}</td>
                <td>{resolution.typeDocumentName}</td>
                <td>{resolution.resolutionDate}</td>
                <td>{`${resolution.from ?? ''} - ${resolution.to ?? ''}`}</td>
                <td>{`${resolution.dateFrom ?? ''} → ${resolution.dateTo ?? ''}`}</td>
                <td>{resolution.technicalKey}</td>
                <td className={styles.actions}>
                  <Button
                    size='sm'
                    aria-label={t('resolutions.editOne', { prefix: resolution.prefix })}
                    onClick={() => setSignal(editing, resolution)}
                  >
                    <FaEdit aria-hidden='true' />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </TabPanel>
      <ResolutionFormModal
        nit={nit}
        isOpen={creating.value}
        mode='create'
        title={t('resolutions.newInEnvironment', { environment: companyLabel })}
        typeDocuments={typeDocuments}
        markRequired={false}
        technicalKeyApplies={scope !== 'support'}
        onClose={() => setSignal(creating, false)}
        onSaved={saved}
      />
      {editing.value && (
        <ResolutionFormModal
          key={editing.value.id}
          nit={nit}
          isOpen
          mode='edit'
          title={t('resolutions.editTitle')}
          typeDocuments={typeDocuments}
          resolution={editing.value}
          markRequired={false}
          technicalKeyApplies={scope !== 'support'}
          onClose={() => setSignal(editing, null)}
          onSaved={saved}
        />
      )}
    </div>
  )
}
