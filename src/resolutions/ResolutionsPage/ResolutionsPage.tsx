import type { FC } from 'react'
import { Link, useParams, useSearchParams } from 'wouter'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaArrowLeft, FaPlus } from 'react-icons/fa'
import { TbEdit } from 'react-icons/tb'
import { serverMessage, useRemoteData } from '../../api-client'
import { fetchCatalogs } from '../../catalogs'
import { fetchCompanyProfile } from '../../companies'
import { Button, Card, DataTable, Pagination, buttonClassName } from '../../design-system'
import { translate as t } from '../texts'
import { PageHeader } from '../../layouts'
import { notify } from '../../notifications'
import { adoptCompanyEnvironment, fetchResolutions } from '../adapters/resolutions-api'
import { ResolutionFormModal } from '../ResolutionFormModal'
import { PAGE_TYPE_DOCUMENT_CODES } from '../rules'
import type { Resolution, ResolutionPrefill } from '../types'
import type { ResolutionsPageProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const ResolutionsPage: FC<ResolutionsPageProps> = ({ prefilled = false }) => {
  useSignals()
  const { nit = '' } = useParams<{ nit: string }>()
  const [search] = useSearchParams()
  const page = useSignal(1)
  const profile = useRemoteData(`profile-${nit}`, () => fetchCompanyProfile(nit))
  const listing = useRemoteData(`resolutions-${nit}-${page.value}`, () =>
    fetchResolutions(nit, undefined, page.value)
  )
  const catalogs = useRemoteData('type-documents', () => fetchCatalogs(['type_documents']))
  const creating = useSignal(prefilled)
  const editing = useSignal<Resolution | null>(null)
  const prefill = Object.fromEntries(search) as ResolutionPrefill
  const company = profile.state.value.status === 'ready' ? profile.state.value.data : null
  const list = listing.state.value.status === 'ready' ? listing.state.value.data : null
  const typeDocuments =
    catalogs.state.value.status === 'ready'
      ? catalogs.state.value.data.type_documents.filter(entry =>
          PAGE_TYPE_DOCUMENT_CODES.includes(entry.code ?? '')
        )
      : []

  const saved = (): void => {
    setSignal(creating, false)
    setSignal(editing, null)
    listing.reload()
  }

  const adopt = async (resolution: Resolution): Promise<void> => {
    try {
      const outcome = await adoptCompanyEnvironment(nit, resolution.id)
      notify('success', outcome.message ?? t('resolutions.environmentUpdated'))
      listing.reload()
    } catch (error) {
      notify('error', serverMessage(error, t('common.unexpectedError')))
    }
  }

  return (
    <>
      <PageHeader
        title={t('resolutions.title')}
        subtitle={
          company && (
            <span className={styles.subtitle}>
              {`${company.name} - ${company.email} - ${company.identificationNumber}-${company.dv}`}
            </span>
          )
        }
        actions={
          <>
            <Link href='/home' className={buttonClassName('secondary', 'sm')}>
              <FaArrowLeft aria-hidden='true' /> {t('common.back')}
            </Link>
            <Button size='sm' className={styles.create} onClick={() => setSignal(creating, true)}>
              <FaPlus aria-hidden='true' /> {t('resolutions.create')}
            </Button>
          </>
        }
      />
      <Card>
        <DataTable label={t('resolutions.title')} className={styles.frame}>
          <thead>
            <tr>
              <th>{t('resolutions.environment')}</th>
              <th>{t('resolutions.prefix')}</th>
              <th>{t('resolutions.numberColumn')}</th>
              <th>{t('resolutions.typeDocument')}</th>
              <th>{t('resolutions.dateColumn')}</th>
              <th>{t('resolutions.range')}</th>
              <th>{t('resolutions.start')}</th>
              <th>{t('resolutions.end')}</th>
              <th>{t('resolutions.technicalKey')}</th>
              <th className={styles.actions}>{t('common.actionsColumn')}</th>
            </tr>
          </thead>
          <tbody>
            {list?.resolutions.map(resolution => (
              <tr key={resolution.id}>
                <td>
                  {resolution.environmentId === 1 && t('common.production')}
                  {resolution.environmentId === 2 && t('common.habilitation')}
                  {resolution.environmentId !== 1 && resolution.environmentId !== 2 && (
                    <Button size='xs' variant='warning' onClick={() => void adopt(resolution)}>
                      {t('resolutions.adopt')}
                    </Button>
                  )}
                </td>
                <td>{resolution.prefix}</td>
                <td>{resolution.resolution}</td>
                <td>{resolution.typeDocumentName}</td>
                <td>{resolution.resolutionDate}</td>
                <td>{`${resolution.from ?? ''} - ${resolution.to ?? ''}`}</td>
                <td>{resolution.dateFrom}</td>
                <td>{resolution.dateTo}</td>
                <td>{resolution.technicalKey}</td>
                <td className={styles.actions}>
                  <Button
                    size='sm'
                    aria-label={t('resolutions.editOne', { prefix: resolution.prefix })}
                    onClick={() => setSignal(editing, resolution)}
                  >
                    <TbEdit size={20} aria-hidden='true' />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
        {list && (
          <div className={styles.pagination}>
            <Pagination
              currentPage={list.currentPage}
              lastPage={list.lastPage}
              onSelect={next => setSignal(page, next)}
              label={t('common.pagination')}
              previousLabel={t('common.previous')}
              nextLabel={t('common.next')}
            />
          </div>
        )}
      </Card>
      <ResolutionFormModal
        nit={nit}
        isOpen={creating.value}
        mode='create'
        title={t('resolutions.newTitle')}
        typeDocuments={typeDocuments}
        prefill={prefill}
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
          onClose={() => setSignal(editing, null)}
          onSaved={saved}
        />
      )}
    </>
  )
}
