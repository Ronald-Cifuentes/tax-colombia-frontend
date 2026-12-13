import type { FC } from 'react'
import { Link } from 'wouter'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaPlus } from 'react-icons/fa'
import { errorMessage, useRemoteData } from '../../api-client'
import { fetchCatalogs } from '../../catalogs'
import {
  Alert,
  Card,
  DataTable,
  Panel,
  buttonClassName,
  controlClassName,
} from '../../design-system'
import { translate as t } from '../texts'
import { PageHeader } from '../../layouts'
import { fetchCompanyDirectory } from '../adapters/companies-api'
import { CompanyActions } from '../CompanyActions'
import { EditCompanyModal } from '../EditCompanyModal'
import { matchesFilter } from '../filter'
import type { CompanyFilterField, CompanySummary } from '../types'
import { COMPANY_FORM_CATALOGS, FILTER_FIELDS } from './consts'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const CompaniesPage: FC = () => {
  useSignals()
  const directory = useRemoteData('companies', fetchCompanyDirectory)
  const catalogs = useRemoteData('company-form-catalogs', () =>
    fetchCatalogs(COMPANY_FORM_CATALOGS)
  )
  const filterField = useSignal<CompanyFilterField>('nit')
  const filterText = useSignal('')
  const editing = useSignal<CompanySummary | null>(null)
  const state = directory.state.value
  const companies = state.status === 'ready' ? state.data.companies : []

  return (
    <>
      <PageHeader
        title={t('companies.title')}
        actions={
          state.status === 'ready' &&
          state.data.canCreateCompanies && (
            <Link
              href='/configuration_admin'
              className={buttonClassName('primary', 'sm', styles.create)}
            >
              <FaPlus aria-hidden='true' />
              {t('companies.create')}
            </Link>
          )
        }
      />
      {state.status === 'failed' && (
        <Alert tone='danger'>{t('common.loadFailed', { reason: errorMessage(state.error) })}</Alert>
      )}
      <Card className={styles.filters}>
        <Panel>
          <div className={styles.filterRow}>
            <div className={styles.filterField}>
              <label htmlFor='filter-type' className={styles.label}>
                <strong>{t('companies.filterBy')}</strong>
              </label>
              <select
                id='filter-type'
                className={controlClassName()}
                value={filterField.value}
                onChange={event => setSignal(filterField, event.target.value as CompanyFilterField)}
              >
                {FILTER_FIELDS.map(option => (
                  <option key={option.value} value={option.value}>
                    {t(option.label)}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.searchField}>
              <label htmlFor='filter-text' className={styles.label}>
                <strong>{t('companies.search')}</strong>
              </label>
              <input
                id='filter-text'
                type='text'
                className={controlClassName()}
                placeholder={t('companies.searchPlaceholder')}
                value={filterText.value}
                onChange={event => setSignal(filterText, event.target.value)}
              />
            </div>
          </div>
        </Panel>
      </Card>
      <Card>
        <DataTable label={t('companies.tableLabel')}>
          <thead>
            <tr>
              <th>{t('companies.columnId')}</th>
              <th>{t('companies.columnClient')}</th>
              <th>{t('companies.columnDocuments')}</th>
              <th>{t('companies.columnUserName')}</th>
              <th>{t('companies.columnUserEmail')}</th>
              <th>
                <span className='u-sr-only'>{t('common.actions')}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {companies
              .filter(company => matchesFilter(company, filterField.value, filterText.value))
              .map(company => (
                <tr key={company.id}>
                  <td>{company.id}</td>
                  <td>{`${company.identificationNumber}-${company.dv}`}</td>
                  <td>{company.totalDocuments}</td>
                  <td>{company.userName}</td>
                  <td>{company.userEmail}</td>
                  <td className={styles.actions}>
                    <CompanyActions company={company} onEdit={() => setSignal(editing, company)} />
                  </td>
                </tr>
              ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={6} className={styles.total}>
                {t('companies.total', { count: companies.length })}
              </td>
            </tr>
          </tfoot>
        </DataTable>
      </Card>
      <EditCompanyModal
        company={editing.value}
        catalogs={catalogs.state.value}
        onClose={() => setSignal(editing, null)}
        onUpdated={directory.reload}
      />
    </>
  )
}
