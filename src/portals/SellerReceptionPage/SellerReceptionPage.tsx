import type { FC, SubmitEvent } from 'react'
import { useParams } from 'wouter'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { Button, ConfigCard, controlClassName } from '../../design-system'
import { translate as t } from '../texts'
import { PortalMessage, PublicLayout } from '../../layouts'
import { receiveSellerDocument } from '../adapters/portals-api'
import { PORTAL_BRAND } from '../consts'
import { noticeFrom } from '../functions'
import type { PortalNotice } from '../types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const SellerReceptionPage: FC = () => {
  useSignals()
  const { nit = '' } = useParams<{ nit: string }>()
  const notice = useSignal<PortalNotice | null>(null)

  const submit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    const file = new FormData(event.currentTarget).get('formFileInput') as File
    try {
      setSignal(notice, await receiveSellerDocument(nit, file))
    } catch (error) {
      setSignal(
        notice,
        noticeFrom(error, {
          title: t('portals.receptionTitle'),
          message: t('common.unexpectedError'),
        })
      )
    }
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
    <PublicLayout brand={PORTAL_BRAND}>
      <ConfigCard title={t('portals.receptionHeading')}>
        <form className={styles.form} onSubmit={submit}>
          <input
            type='file'
            name='formFileInput'
            aria-label={t('portals.receptionFile')}
            className={[controlClassName(), styles.file].join(' ')}
          />
          <div className={styles.actions}>
            <Button type='submit'>{t('portals.receive')}</Button>
          </div>
        </form>
      </ConfigCard>
    </PublicLayout>
  )
}
