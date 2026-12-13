import type { FC } from 'react'
import { Link, useSearchParams } from 'wouter'
import { FaArrowLeft } from 'react-icons/fa'
import { useRemoteData } from '../../api-client'
import { EnvironmentBadge } from '../../companies'
import { Card, FilterBar, Panel, buttonClassName, type FilterValue } from '../../design-system'
import { translate as t } from '../texts'
import { PageHeader } from '../../layouts'
import { fetchReceivedDocuments } from '../adapters/events-api'
import { EventsTable } from '../EventsTable'
import type { EventQuery } from '../types'
import { EVENT_FIELDS } from './consts'
import { describeSearch, readEventQuery, writeEventQuery } from './functions'
import type { CompanyEventsPanelProps } from './types'
import styles from './styles.module.scss'

export const CompanyEventsPanel: FC<CompanyEventsPanelProps> = ({ company }) => {
  const [search, setSearch] = useSearchParams()
  const nit = company.identificationNumber
  const query = readEventQuery(search)
  const listing = useRemoteData(`events-${nit}-${search.toString()}`, () =>
    fetchReceivedDocuments(nit, query)
  )
  const page = listing.state.value.status === 'ready' ? listing.state.value.data : null
  const { searching, display } = describeSearch(query)

  const update = (next: Partial<EventQuery>): void => {
    setSearch(writeEventQuery(search, { ...query, ...next }))
  }

  return (
    <>
      <PageHeader
        title={`${company.name} - ${nit}`}
        subtitle={
          <>
            <span className={styles.muted}>{t('documents.chooseType')}</span>
            <EnvironmentBadge status={company.environments.event} />
          </>
        }
        actions={
          <Link href='/home' className={buttonClassName('secondary', 'sm')}>
            <FaArrowLeft aria-hidden='true' /> {t('common.back')}
          </Link>
        }
      />
      <Card className={styles.card}>
        <FilterBar
          fields={EVENT_FIELDS}
          value={{ field: query.field, term: query.term, to: query.to }}
          total={page?.total ?? 0}
          labels={{
            field: t('documents.searchField'),
            value: t('documents.searchValue'),
            valuePlaceholder: t('documents.searchPlaceholder'),
            from: t('documents.from'),
            to: t('documents.to'),
            search: t('common.search'),
            clear: t('documents.clear'),
            clearTitle: t('documents.clearTitle'),
            results: (total, label, value) => t('documents.results', { total, label, value }),
          }}
          onSearch={(next: FilterValue) => update({ ...next, page: 1 })}
          onClear={() => update({ term: '', to: '', page: 1 })}
        />
        {page && (
          <Panel className={styles.tablePanel}>
            <EventsTable
              page={page}
              customerNit={nit}
              emptyMessage={
                searching ? t('events.noMatches', { value: display }) : t('events.empty')
              }
              onPage={next => update({ page: next })}
              onChanged={listing.reload}
            />
          </Panel>
        )}
      </Card>
    </>
  )
}
