import { Fragment, type FC, type SubmitEvent } from 'react'
import { useParams } from 'wouter'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { translate as t } from '../texts'
import { PortalLayout, PortalMessage } from '../../layouts'
import { sendPortalEvent } from '../adapters/portals-api'
import { PORTAL_BRAND } from '../consts'
import { noticeFrom } from '../functions'
import type { PortalNotice } from '../types'
import { DOCUMENT_EVENTS, REASONS_PER_LINE, REJECTION_EVENT, REJECTION_REASONS } from './consts'
import styles from './styles.module.scss'
import { toWire } from '../../api-client'
import { setSignal } from '../../local-state'
import { formText } from '../../browser'

export const AcceptRejectPage: FC = () => {
  useSignals()
  const params = useParams<{
    nit: string
    customer: string
    prefix: string
    number: string
    date: string
  }>()
  const notice = useSignal<PortalNotice | null>(null)

  const send = async (eventCode: string, rejectionId?: string): Promise<void> => {
    try {
      const outcome = await sendPortalEvent(
        toWire({
          companyIdnumber: params.nit,
          customerIdnumber: params.customer,
          prefix: params.prefix,
          docnumber: params.number,
          issuedate: params.date,
          eventcode: eventCode,
          ...(rejectionId ? toWire({ rejectionId }) : {}),
        })
      )
      setSignal(notice, {
        title: t('portals.eventResult', { message: outcome.message }),
        message: outcome.detail ?? outcome.message,
      })
    } catch (error) {
      setSignal(
        notice,
        noticeFrom(error, {
          title: t('portals.eventError'),
          message: t('common.unexpectedError'),
        })
      )
    }
  }

  const reject = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault()
    void send(REJECTION_EVENT, formText(event.currentTarget, 'rejection_id'))
  }

  if (notice.value) {
    return (
      <PortalMessage
        brand={PORTAL_BRAND}
        title={notice.value.title}
        message={notice.value.message}
        backLabel={t('portals.back')}
      />
    )
  }

  return (
    <PortalLayout brand={PORTAL_BRAND} title={t('portals.acceptRejectTitle')}>
      {DOCUMENT_EVENTS.map(item => (
        <div key={item.code} className={styles.block}>
          <p className={styles.text}>{t(item.description)}</p>
          <button type='button' className={styles.button} onClick={() => void send(item.code)}>
            {t(item.action)}
          </button>
        </div>
      ))}
      <form className={styles.block} onSubmit={reject}>
        <p className={styles.text}>{t('portals.eventRejectText')}</p>
        <fieldset className={styles.reasons}>
          <legend className={styles.text}>{t('portals.rejectionReason')}</legend>
          {REJECTION_REASONS.map((reason, index) => (
            <Fragment key={reason.id}>
              <label className={styles.reason}>
                <input
                  type='radio'
                  name='rejection_id'
                  value={reason.id}
                  defaultChecked={reason.id === '1'}
                />{' '}
                {t(reason.label)}
              </label>
              {index % REASONS_PER_LINE === REASONS_PER_LINE - 1 ? <br /> : ' '}
            </Fragment>
          ))}
        </fieldset>
        <button type='submit' className={styles.button}>
          {t('portals.eventReject')}
        </button>
      </form>
    </PortalLayout>
  )
}
