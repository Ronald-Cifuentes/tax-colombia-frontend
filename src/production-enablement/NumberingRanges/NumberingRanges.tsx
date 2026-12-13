import type { FC } from 'react'
import { Link } from 'wouter'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaImage, FaInfoCircle, FaPlus } from 'react-icons/fa'
import { Button, CarouselModal, DataTable, buttonClassName } from '../../design-system'
import { translate as t } from '../texts'
import { consultNumberingRanges } from '../adapters/enablement-api'
import { creationLink, readNumberingRanges } from '../numbering'
import type { RangeState } from '../types'
import { RESOLUTION_STEPS } from './consts'
import type { NumberingRangesProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const NumberingRanges: FC<NumberingRangesProps> = ({ nit, scope }) => {
  useSignals()
  const result = useSignal<RangeState>({ kind: 'idle' })
  const previewing = useSignal(false)

  const consult = async (): Promise<void> => {
    setSignal(result, { kind: 'loading' })
    try {
      const ranges = readNumberingRanges(await consultNumberingRanges(nit, scope))
      if (ranges === null)
        setSignal(result, { kind: 'message', text: t('enablement.noValidRanges') })
      else if (ranges.ranges.length === 0) {
        setSignal(result, {
          kind: 'message',
          text: ranges.description || t('enablement.noValidRangesPeriod'),
        })
      } else setSignal(result, { kind: 'ready', result: ranges })
    } catch {
      setSignal(result, { kind: 'message', text: t('enablement.consultFailed') })
    }
  }

  const current = result.value

  return (
    <>
      <h3 className={styles.title}>
        {t('enablement.rangesTitle')}{' '}
        <span title={t('enablement.rangesHelp')}>
          <FaInfoCircle aria-label={t('enablement.rangesHelp')} className={styles.info} />
        </span>
        <button
          type='button'
          className={styles.preview}
          onClick={() => setSignal(previewing, true)}
        >
          <FaImage aria-hidden='true' /> {t('common.preview')}
        </button>
      </h3>
      <Button variant={scope === 'invoice' ? 'primary' : 'info'} onClick={() => void consult()}>
        {t('enablement.consult')}
      </Button>
      <div className={styles.result}>
        {current.kind === 'loading' && t('enablement.consulting')}
        {current.kind === 'message' && <span className={styles.error}>{current.text}</span>}
        {current.kind === 'ready' && (
          <DataTable label={t('enablement.rangesTitle')}>
            <thead>
              <tr>
                <th>{t('resolutions.prefix')}</th>
                <th>{t('enablement.resolutionNumber')}</th>
                <th>{t('enablement.resolutionDate')}</th>
                <th>{t('resolutions.range')}</th>
                <th>{t('enablement.validFrom')}</th>
                <th>{t('enablement.validTo')}</th>
                <th>{t('resolutions.technicalKey')}</th>
                <th>{t('common.actionsColumn')}</th>
              </tr>
            </thead>
            <tbody>
              {current.result.ranges.map(range => (
                <tr key={`${range.prefix}-${range.resolutionNumber}`}>
                  <td>{range.prefix}</td>
                  <td>{range.resolutionNumber}</td>
                  <td>{range.resolutionDate}</td>
                  <td>{`${range.fromNumber} - ${range.toNumber}`}</td>
                  <td>{range.validDateFrom}</td>
                  <td>{range.validDateTo}</td>
                  <td>{range.technicalKey}</td>
                  <td>
                    <Link
                      href={creationLink(nit, range)}
                      className={buttonClassName(scope === 'invoice' ? 'primary' : 'info', 'sm')}
                    >
                      <FaPlus aria-hidden='true' /> {t('enablement.create')}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </div>
      {previewing.value && (
        <CarouselModal
          title={t('enablement.previewTitle')}
          slides={RESOLUTION_STEPS}
          onClose={() => setSignal(previewing, false)}
          labels={{
            close: t('common.close'),
            previous: t('common.previous'),
            next: t('common.next'),
          }}
        />
      )}
    </>
  )
}
